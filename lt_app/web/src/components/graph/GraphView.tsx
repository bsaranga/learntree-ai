'use client'

import './graphoverrides.css'

// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { default as Graph } from 'graphology'
import { GraphTitle } from "./GraphUtils"
import GenAIModel from "@/enums/genAIModels"
import { IEdge, INode } from "@/interfaces/graph"
import { CmapCreate } from "@/dtos/request/cmapcreate"
import { CmapMetadata } from "@/dtos/response/cmapmetadata"
import { MouseEvent, useEffect, useMemo, useRef, useState } from "react"
import cmapInitializationStreamParser from "@/parsers/conceptMapInitParser"
import { debounce, neoFetchClient } from "@/helpers/clientUtils"
import { ExpandNodeDTO } from '@/dtos/request/expandnode'
import { Node, SubGraphDTO } from '@/dtos/request/subgraph'
import { createCustomEvent, ISubscriber, publishEvent, subscribe } from '@/events/PubSub'
import { levenshteinSimilarity, randomPointOnCircle } from '@/helpers/graphUtils'
import GraphOverlay from './GraphOverlay'
import { nodeExplainEvent, setActiveTopicEvent, setGraphBusyEvent, updateNodesEvent } from '@/events/customEvents'
import { bidirectional } from 'graphology-shortest-path'
import flatStreamParser from '@/parsers/flatStreamParser'
import { GraphContext } from './GraphContext'
import { addToEdgeCache, addToNodeCache, addToNodesToBeUpdatedCache, getEphemeralGraphState, setActiveNode, setActiveSelectionType, setCmapMetadata, setCurrentRoot, setEdgeCache, setEdgesToBeUpdatedCache, setGraphLoaded, setHoveredLink, setHoveredNode, setLabelSwitch, setNodeCache, setNodesToBeUpdatedCache, setSelectedLink, setSelectedNode, setShortestPathToNode } from '@/state/graphState'
import ForceGraph from './ForceGraph'
import { NodePeekDTO } from '@/dtos/request/nodepeek'
import { EdgePeekDTO } from '@/dtos/request/edgepeek'

const DEBUG = false;
const sha256 = new hashes.SHA256;

async function markCmapAsInitialized(cmapId: string): Promise<Response> {
    return await neoFetchClient(`/cmapmetadata/markasinit/${cmapId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        }
    });
}

async function isCmapInitialized(cmapId: string): Promise<Response> {
    return await neoFetchClient(`/cmapmetadata/isinit/${cmapId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });
}

const cmapInitAbortController = new AbortController();
cmapInitAbortController.signal.addEventListener('abort', (ev) => {
    console.log(ev);
    console.log('REQUEST ABORTED...');
})

export default function GraphView({cmapMetadata}: {cmapMetadata: CmapMetadata}) {

    function getShortestPathToNode(node: any): {id: string, name: string}[] | null {
        const rootNode = nodes.filter(n => n.data.is_root)[0];
        const path = bidirectional(graphologyInstance.current, rootNode.id, node.id);

        if (path) {
            return nodes.filter(n => path.includes(n.id)).map(n => ({id: n.id, name: n.name}));
        }
        
        return null;
    }

    function zoomToNode(node: any) {
        const {x, y} = node;
        forceGraphRef.current.zoom(2, 1000);
        forceGraphRef.current.centerAt(x, y, 1000);
    }

    function zoomToFit(node1: any, node2: any) {
        forceGraphRef.current.zoomToFit(1000, 50, (node: any) => {
            return node.id == node1.id || node.id == node2.id;
        })
    }

    function setGraphBusy(busy: boolean) {
        publishEvent(createCustomEvent(setGraphBusyEvent, busy));
    }

    // Abort Controllers
    const nodeExpansionRequestAbortController = new AbortController();
    nodeExpansionRequestAbortController.signal.addEventListener('abort', (ev) => {
        console.log(ev);
        console.log('EXPANSION REQUEST ABORTED...');
    });

    // State
    const [nodes, setNodes] = useState<INode[]>([]);
    const [edges, setEdges] = useState<IEdge[]>([]);
    const [initialized, setInitialized] = useState(false);
    const [dim, setDim] = useState({ width: null, height: null });

    // Refs
    const graphologyInstance = useRef<Graph>(new Graph({
        allowSelfLoops: false,
        multi: false,
        type: 'mixed'
    }));

    setCmapMetadata(cmapMetadata.id, cmapMetadata.name, cmapMetadata.field);
    const forceGraphRef = useRef<any>(null);
    const graphContainerRef = useRef<HTMLDivElement>(null);
    const graphOverlayRef = useRef<any>(null);
    const contextMenuRef = useRef<HTMLDivElement>(null);
    const peekerRef = useRef<HTMLDivElement>(null);

    const payload: CmapCreate = useMemo(() => {
        const metadata = cmapMetadata;
        return {
            prompt: metadata.prompt,
            name: metadata.name,
            field: metadata.field,
            init_num: 7
        } as CmapCreate;  
    }, [cmapMetadata]);

    // Graph Creation Utils
    function createNewNode(name: string, type: 'root' | 'related' = 'related'): INode {
        const { selectedNode } = getEphemeralGraphState();
        const node_id = sha256.hex(name.replace(" ", "").toLowerCase());

        if (type == 'root') {
            return {
                id: node_id,
                name: name,
                data: {
                    incoming: 0,
                    outgoing: 0,
                    is_root: true,
                    timestamp: new Date().toISOString()
                }
            }
        }

        // if there's a selected node, we need to place the new node in the vicinity of the selected node
        if (selectedNode) {
            const [insX, insY] = randomPointOnCircle(selectedNode.x, selectedNode.y, 5);
            return {
                id: node_id,
                name: name,
                data: {
                    incoming: 1,
                    outgoing: 0,
                    timestamp: new Date().toISOString()
                },
                x: insX,
                y: insY
            }
        }

        return {
            id: node_id,
            name: name,
            data: {
                incoming: 1,
                outgoing: 0,
                timestamp: new Date().toISOString()
            }
        }
        
    }

    function createNewEdge(source: INode, target: INode): IEdge {
        return {
            id: sha256.hex(`${source.name.replace(" ", "").toLowerCase()}->${target.name.replace(" ", "").toLowerCase()}`),
            source: source.id,
            target: target.id,
            data: {
                timestamp: new Date().toISOString()
            }
        }
    }

    // API Calls related to graph
    async function saveGraphChunk(cmap_id: string) {
        // map before saving, we don't want to save full fledged nodes
        // in source and target
        const { nodeCache, edgeCache } = getEphemeralGraphState();
        const subGraphDTO: SubGraphDTO = {
            cmap_id: cmap_id,
            graph_data: {
                nodes: nodeCache.map(node => ({
                    id: node.id,
                    node_data: JSON.stringify({
                        name: node.name,
                        fx: node.fx,
                        fy: node.fy,
                        vx: node.vx,
                        vy: node.vy,
                        x: node.x,
                        y: node.y,
                        ...node.data
                    }),
                    timestamp: node.data.timestamp
                })),
                edges: edgeCache.map(edge => ({
                    id: edge.id,
                    source: edge.source.id,
                    target: edge.target.id,
                    edge_data: JSON.stringify({
                        ...edge.data
                    }),
                    timestamp: edge.data.timestamp
                }))
            }
        }

        const response = await (await neoFetchClient('/graph', {
            method: 'POST',
            body: JSON.stringify(subGraphDTO),
            headers: {
                'Content-Type': 'application/json'
            }
        })).json();

        // clear
        setNodeCache([]);
        setEdgeCache([]);
    };

    async function updateNodes() {
        const { nodesToBeUpdatedCache } = getEphemeralGraphState();
        if (nodesToBeUpdatedCache) {
            const mappedNodes: Node[] = nodesToBeUpdatedCache.map((node: INode) => ({
                id: node.id,
                node_data: JSON.stringify({
                    name: node.name,
                    fx: node.fx,
                    fy: node.fy,
                    vx: node.vx,
                    vy: node.vy,
                    x: node.x,
                    y: node.y,
                    ...node.data
                }),
                timestamp: node.data['timestamp']
            }));
    
            const response = await (await neoFetchClient(`/graph/node/${cmapMetadata.id}`, {
                method: 'PUT',
                body: JSON.stringify(mappedNodes),
                headers: {
                    'Content-Type': 'application/json'
                }
            })).json();

            setNodesToBeUpdatedCache([])
        }
    }

    async function updateEdges() {
        const { edgesToBeUpdatedCache } = getEphemeralGraphState();
        if (edgesToBeUpdatedCache) {
            const mappedEdges: any[] = edgesToBeUpdatedCache.map((edge: IEdge) => ({
                id: edge.id,
                source: edge.source.id,
                target: edge.target.id,
                edge_data: JSON.stringify({
                    ...edge.data
                }),
                timestamp: edge.data['timestamp']
            }));

            const response = await (await neoFetchClient(`/graph/edge/${cmapMetadata.id}`, {
                method: 'PUT',
                body: JSON.stringify(mappedEdges),
                headers: {
                    'Content-Type': 'application/json'
                }
            })).json();

            console.log(response);
            setEdgesToBeUpdatedCache([]);
        }
    }

    async function handleNodeExpand(event: MouseEvent): Promise<void> {
        event.preventDefault();
        setGraphBusy(true);
        const { selectedNode, shortestPathToNode } = getEphemeralGraphState();
        // we need to keep track of the current root node
        const currentRoot = setCurrentRoot(selectedNode);

        const expandNodePayload: ExpandNodeDTO = {
            metadata: {
                cmap_id: cmapMetadata.id,
                title: cmapMetadata.name,
                field: cmapMetadata.field
            },
            selected_node: currentRoot.name,
            num_sub_concepts: 5,
            concept_hierarchy: shortestPathToNode.map((p: any) => p.name),
            bag_of_concepts: nodes.map(node => node.name)
        }

        try {
            const response = await neoFetchClient('/graph/node/expand', {
                method: 'POST',
                body: JSON.stringify(expandNodePayload),
                headers: {
                    'Content-Type': 'application/json',
                    'GenAIModel': GenAIModel.GPT4o
                },
                signal: nodeExpansionRequestAbortController.signal
            });

            const reader = response.body?.getReader();

            if (reader) {

                reader.closed.then(async () => {
                    await updateNodes();
                    await saveGraphChunk(cmapMetadata.id);
                });

                await flatStreamParser(reader, (payload) => {
                    const newNode = createNewNode(payload);
                    let existingNode = nodes.filter((node) => node.id == newNode.id)[0];

                    if (!existingNode) {
                        const similarNodes = nodes.filter((node) => {
                            if (levenshteinSimilarity(node.name, payload) > 0.83) {
                                return node;
                            }
                        });
    
                        if (similarNodes.length == 1) {
                            existingNode = similarNodes[0];
                        } else if (similarNodes.length > 1) {
                            console.log('%cMORE THAN 1 SIMILAR NODES FOUND', 'color: red');
                            console.log(similarNodes);
                        }
                    }

                    setNodes(nodes => {
                        if (!existingNode) {
                            const mappedNodes = nodes.map((node) => {
                                if (node.id == currentRoot.id) {
                                    // in-memory changes
                                    node.data.outgoing += 1;
                                    node.data.timestamp = new Date().toISOString();
                                    node.data['expanded'] = true;

                                    // persist changes
                                    addToNodesToBeUpdatedCache(setCurrentRoot(node));
                                }
                                return node;
                            });

                            addToNodeCache(newNode);
                            return [...mappedNodes, newNode];
                        }
                        return nodes;
                    });
    
                    setEdges(edges => {
                        const { currentRoot } = getEphemeralGraphState();
                        if (!existingNode) {
                            const newEdge: IEdge = createNewEdge(currentRoot, newNode);
                            addToEdgeCache(newEdge);
                            return [...edges, newEdge];
                        }
                        
                        const reverseEdgeId = sha256.hex(`${existingNode.name.replace(" ", "").toLowerCase()}->${currentRoot.name.replace(" ", "").toLowerCase()}`);
                        
                        // check existing edge
                        if (edges.some(edge => edge.id === reverseEdgeId)) {
                            console.log(`edge between ${existingNode.name} and ${currentRoot.name} already exists`);
                            return edges;
                        }
                        
                        // add new edge between existing nodes
                        const newEdge: IEdge = createNewEdge(currentRoot, existingNode);

                        if (newEdge.source == newEdge.target) {
                            console.log('%cSELF LOOP DETECTED', 'color: red');
                            return edges;
                        }
                        
                        // update target node
                        existingNode.data['incoming'] += 1;
                        existingNode.data.timestamp = new Date().toISOString();
                        addToNodesToBeUpdatedCache(existingNode);
                        
                        // update source node
                        currentRoot.data['outgoing'] += 1;
                        currentRoot.data.timestamp = new Date().toISOString();
                        addToNodesToBeUpdatedCache(setCurrentRoot(currentRoot));
                        
                        addToEdgeCache(newEdge);
                        return [...edges, newEdge]
                    });
                });
            } else {
                throw new Error("No stream reader");
            }
            setGraphBusy(false);
        } catch (error) {
            console.error(error);
            setGraphBusy(false);
            nodeExpansionRequestAbortController.abort('An error occurred while expanding node');
        }

        const to = setTimeout(() => {
            zoomToNode(currentRoot);
            clearTimeout(to);
        }, 400);
    }

    // Event Subscribers
    useEffect(() => {
        // TODO: this is not ideal, the subscribers are refreshed on every node update during 'expand'
        console.log("SUBSCRIBING TO EVENTS");
        const allSubscribers: ISubscriber[] = [];
        
        allSubscribers.push(
            subscribe(setGraphBusyEvent, (event: CustomEvent<boolean>) => {
                if (event.detail) {
                    graphContainerRef.current?.classList.add('pointer-events-none');
                } else {
                    graphContainerRef.current?.classList.remove('pointer-events-none');
                }
            })
        );

        allSubscribers.push(
            subscribe(updateNodesEvent, (event: CustomEvent<void>) => {
                const { nodesToBeUpdatedCache } = getEphemeralGraphState();
                if (nodesToBeUpdatedCache) {
                    updateNodes();
                }
            })
        );

        return () => {
            console.log("CLEANING UP SUBSCRIBERS");
            allSubscribers.forEach(subscriber => subscriber.unsubscribe());
        }
    }, [nodes])

    // Data loader
    useEffect(() => {
        async function loadData(metadata: CmapMetadata) {
            const response = await (await isCmapInitialized(metadata.id)).json();
            if (!response['initialized']) {
                const initResponse = await neoFetchClient('/cmap/init', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                    headers: {
                        'Content-Type': 'application/json',
                        'GenAIModel': GenAIModel.GPT4o
                    },
                    signal: cmapInitAbortController.signal
                });

                const reader = initResponse.body?.getReader();
                if (reader) {

                    reader.closed.then(async () => {
                        const response = await (await markCmapAsInitialized(metadata.id)).json();
                        if (Object.hasOwn(response, 'initialized') && response['initialized']) {
                            setInitialized(true);
                            await saveGraphChunk(metadata.id);
                        }
                    });

                    await cmapInitializationStreamParser(reader, (payload, type) => {
                        
                        if (payload) {
                            if (type == 'root_concept') {
                                setActiveTopic(payload);
                            }
                            
                            const currentNode: INode = createNewNode(payload);
                            setSelectedNode(currentNode);
        
                            setNodes(nodes => {
                                if (type == 'root_concept') {
                                    setCurrentRoot(createNewNode(payload, 'root'));

                                    publishEvent(createCustomEvent(nodeExplainEvent, {
                                        main_topic: cmapMetadata.name,
                                        topic: payload,
                                        field: cmapMetadata.field,
                                        concept_hierarchy: []
                                    }));

                                    const { currentRoot } = getEphemeralGraphState();
                                    setNodeCache([...nodes, currentRoot]);
                                    return [...nodes, currentRoot];
                                } else {
                                    const mappedNodes = nodes.map((node) => {
                                        const { currentRoot } = getEphemeralGraphState();
                                        if (node.id == currentRoot.id) {
                                            node.data.outgoing += 1;
                                        }
                                        return node;
                                    });

                                    setNodeCache([...mappedNodes, currentNode]);
                                    return [...mappedNodes, currentNode];
                                }
                            });
        
                            setEdges(edges => {
                                if (type == 'related_concepts') {
                                    const { currentRoot } = getEphemeralGraphState();
                                    const newEdge: IEdge = {
                                        id: sha256.hex(`${currentRoot.name.replace(" ", "").toLowerCase()}->${currentNode.name.replace(" ", "").toLowerCase()}`),
                                        source: currentRoot.id as string,
                                        target: currentNode.id as string,
                                        data: {
                                            timestamp: new Date().toISOString()
                                        }
                                    };
                                    setEdgeCache([...edges, newEdge]);
                                    return [...edges, newEdge];
                                } else {
                                    setEdgeCache([...edges]);
                                    return [...edges]
                                };
                            });
                        }
                    });
                } else {
                    cmapInitAbortController.abort('An error occurred while initializing cmap');
                    throw new Error('Null response reader');
                }
                
            } else {
                setInitialized(true);
            }
        }

        loadData(cmapMetadata);

    }, [payload, cmapMetadata]);

    // Post-initialized data loader
    useEffect(() => {
        async function loadPostInit(cmapId: string) {
            const response = await (await neoFetchClient(`/graph/${cmapId}`)).json();
            const rootTopic = JSON.parse(response.graph_data.nodes[0].node_data)['name'];
            setActiveTopic(rootTopic);
            
            const newNodes: INode[] = response.graph_data.nodes.map((node: Node) => ({
                id: node.id,
                name: JSON.parse(node.node_data)['name'],
                data: JSON.parse(node.node_data),
                fx: JSON.parse(node.node_data)['fx'],
                fy: JSON.parse(node.node_data)['fy'],
                vx: JSON.parse(node.node_data)['vx'],
                vy: JSON.parse(node.node_data)['vy'],
                x: JSON.parse(node.node_data)['x'],
                y: JSON.parse(node.node_data)['y']
            }));

            const newEdges: IEdge[] = response.graph_data.edges.map((edge: any) => ({
                id: edge.id,
                source: edge.source,
                target: edge.target,
                data: JSON.parse(edge.edge_data)
            }));

            setNodes(newNodes);
            setEdges(newEdges);
        }

        if (initialized && nodes.length == 0 && edges.length == 0) {
            loadPostInit(getEphemeralGraphState().cmapId);
        }

        const { graphLoaded } = getEphemeralGraphState();
        if (!graphLoaded) {
            const root_node = nodes.filter(node => node.data.is_root)[0];
            if (root_node) {
                const to = setTimeout(() => {
                    zoomToNode(root_node);
                    clearTimeout(to);
                }, 400);
                setGraphLoaded(true);
            }
        }
    }, [initialized, nodes, edges])

    // Graph configuration
    useEffect(() => {
        if (initialized) {
            if (forceGraphRef.current != null) {
                forceGraphRef.current.d3Force('charge').strength(-100);
                forceGraphRef.current.d3Force('link').distance((l: any) => {
                    const len = l.source.data.radius + 10;
                    const scaling_factor = 0.26;
                    const power = 1.75;
                    const min_text_len = 12;
                    const target_source_avg = (l.source.name.length + l.target.name.length) / 2;
                    return len + scaling_factor * Math.pow(target_source_avg < min_text_len ? min_text_len : target_source_avg, power);
                });
            }
        }
    }, [initialized, nodes, edges])

    // Resize Observer
    useEffect(() => {
        if (initialized) {
            const stateSetter = debounce((contentRect: any) => {
                setDim({width: contentRect.width, height: contentRect.height});
            }, 250);
    
            const observer = new ResizeObserver((entries) => {
                const observedEntry = entries.filter(entry => entry.target.id == 'graph_container')[0];
                stateSetter(observedEntry.contentRect.toJSON());
            });
    
            const element = document.getElementById('graph_container');
            if (element) {
                observer.observe(element as Element);
            }
            
            return () => {
                if (element) {
                    observer.unobserve(element as Element);
                }
                observer.disconnect();
            }
        }
    }, [initialized])

    useEffect(() => {
        // GRAPHOLOGY
        graphologyInstance.current.clear();

        nodes.forEach(node => {
            graphologyInstance.current.addNode(node.id, node.data);
        });

        edges.forEach(edge => {
            if (edge.source.id == undefined || edge.target.id == undefined) {
                graphologyInstance.current.addEdge(edge.source, edge.target, edge.data);
            } else {
                graphologyInstance.current.addEdge(edge.source.id, edge.target.id, edge.data);
            }
        });
    }, [nodes, edges])

    // Event publishing functions

    function handleNodeExplain(event: MouseEvent) {
        event.preventDefault();
        setActiveNode(getEphemeralGraphState().selectedNode);
        const { activeNode, shortestPathToNode } =  getEphemeralGraphState();

        if (activeNode != null) {
            publishEvent(createCustomEvent(nodeExplainEvent, {
                main_topic: cmapMetadata.name,
                topic: activeNode.name,
                field: cmapMetadata.field,
                concept_hierarchy: shortestPathToNode.map((p: any) => p.name)
            }));
        } else throw new Error('No active node found');
    }

    function setActiveTopic(topic: string) {
        publishEvent(createCustomEvent(setActiveTopicEvent, topic));
    }

    function handleEdgePeek(event: MouseEvent): {edgePeekPayload: EdgePeekDTO, edgePeekTitle: string, selectedLink: IEdge} {
        event.preventDefault();
        publishEvent(createCustomEvent(setGraphBusyEvent, true));
        const { selectedLink } = getEphemeralGraphState();
        const sourceNode = selectedLink?.source;
        const targetNode = selectedLink?.target;
        const edgePeekPayload: EdgePeekDTO = {
            field: cmapMetadata.field,
            node_1: sourceNode.name,
            node_2: targetNode.name,
            node_1_path: getShortestPathToNode(sourceNode)?.map((n: any) => n.name) as string[],
            node_2_path: getShortestPathToNode(targetNode)?.map((n: any) => n.name) as string[],
        }

        const edgePeekTitle = `${sourceNode.name} -> ${targetNode.name}`;
        return {
            edgePeekPayload: edgePeekPayload,
            edgePeekTitle: edgePeekTitle,
            selectedLink: selectedLink!
        }
    }

    function handleNodePeek(event: MouseEvent): {nodePeekPayload: NodePeekDTO, selectedNode: INode} {
        event.preventDefault();
        publishEvent(createCustomEvent(setGraphBusyEvent, true));
        const { selectedNode } = getEphemeralGraphState();
        if (selectedNode != null) {
            return {
                nodePeekPayload: {
                    topic: selectedNode.name,
                    field: cmapMetadata.field,
                    path: getShortestPathToNode(selectedNode)?.map((n: any) => n.name) ?? [],
                },
                selectedNode: selectedNode
            }
        } else throw new Error('Selected Node was null');
    }

    // Debugging functions
    function __handleShowState() {
        
    }

    console.log('graph view rendered');

    return (
        <div className="h-full w-full flex flex-col">
            {
                DEBUG &&
                <div className='absolute w-full bg-[#cb303081] p-2 z-100'>
                    <button onClick={__handleShowState} className='bg-black hover:bg-slate-800 text-white p-1 text-xs'>Show State</button>
                </div>
            }
            <GraphContext.Provider value={{
                nodes: nodes,
                edges: edges,
                graphDimensions: dim,
                cmap_name: cmapMetadata.name,
                cmap_field: cmapMetadata.field,
                zoomToNode: zoomToNode,
                zoomToFit: zoomToFit,
                handleNodeExpand: handleNodeExpand,
                handleNodeExplain: handleNodeExplain,
                handleNodePeek: handleNodePeek,
                handleEdgePeek: handleEdgePeek,
                getShortestPathToNode: getShortestPathToNode,
                updateNodes: updateNodes,
                updateEdges: updateEdges,
            }}>
                <GraphTitle />
                <GraphOverlay
                    ref={graphOverlayRef}
                    contextMenuRef={contextMenuRef}
                    peekerRef={peekerRef}
                />
                <ForceGraph
                    forceGraphRef={forceGraphRef} 
                    graphContainerRef={graphContainerRef}
                    graphOverlayRef={graphOverlayRef}
                    peekerRef={peekerRef}
                    contextMenuRef={contextMenuRef}
                />
            </GraphContext.Provider>
        </div>
    )
}