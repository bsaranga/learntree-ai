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
import { MouseEvent, useEffect, useCallback, useMemo, useRef, useState } from "react"
import { debounce, neoFetchClient } from "@/helpers/clientUtils"
import { ExpandNodeDTO } from '@/dtos/request/expandnode'
import { Node, SubGraphDTO } from '@/dtos/request/subgraph'
import { extractNodesAndEdges, levenshteinSimilarity, randomPointOnCircle } from '@/helpers/graphUtils'
import GraphOverlay from './GraphOverlay'
import { bidirectional } from 'graphology-shortest-path'
import flatStreamParser from '@/parsers/flatStreamParser'
import { GraphContext } from './GraphContext'
import { addToEdgeCache, addToNodeCache, addToNodesToBeUpdatedCache, getGraphState, resetActiveNode, setActiveNode, updateGraphState } from '@/state/graphState'
import ForceGraph from './ForceGraph'
import { NodePeekDTO } from '@/dtos/request/nodepeek'
import { EdgePeekDTO } from '@/dtos/request/edgepeek'
import { useLTStore } from '@/state/provider'
import pubSub from '@/events/ModuleScopedPubSub'
import louvain from 'graphology-communities-louvain'
import directStreamParser from '@/parsers/directParser'
import { ConceptMap } from '@/dtos/response/conceptmap'

const DEBUG = false;
const sha256 = new hashes.SHA256;

const cmapInitAbortController = new AbortController();
cmapInitAbortController.signal.addEventListener('abort', (ev) => {
    console.log(ev);
    console.log('REQUEST ABORTED...');
})

export default function GraphView({cmapMetadata}: {cmapMetadata: CmapMetadata}) {

    const navMode = useLTStore(state => state.navMode);
    const setCmapMetadata = useLTStore(state => state.setCmapMetadata);
    const setNavMode = useLTStore(state => state.setNavMode);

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
    const [graphChangeSignal, setGraphChangeSignal] = useState<number>(0);
    const triggerGraphChange = useCallback(() => (setGraphChangeSignal(state => state + 1)), [])

    // Refs
    const graphologyInstance = useRef<Graph>(new Graph({
        allowSelfLoops: false,
        multi: false,
        type: 'mixed'
    }));

    const forceGraphRef = useRef<any>(null);
    const graphContainerRef = useRef<HTMLDivElement>(null);
    const graphOverlayRef = useRef<any>(null);
    const contextMenuRef = useRef<HTMLDivElement>(null);
    const peekerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setCmapMetadata({id: cmapMetadata.id, name: cmapMetadata.name, field: cmapMetadata.field});
    }, [cmapMetadata, setCmapMetadata]);
    
    const payload: CmapCreate = useMemo(() => {
        const metadata = cmapMetadata;
        return {
            prompt: metadata.prompt,
            name: metadata.name,
            field: metadata.field,
            init_num: 7
        } as CmapCreate;  
    }, [cmapMetadata]);

    // Initialization and Loading
    const initializeConceptMap = useCallback(async () => {
        const initResponse = await neoFetchClient('/graph/init2', {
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
                
                triggerGraphChange();
                await saveGraphChunk(cmapMetadata.id);
                resetActiveNode();

                const rootNode = graphologyInstance.current?.findNode((node) => graphologyInstance.current?.getNodeAttributes(node)["is_root"]);
                const neighbors = graphologyInstance.current?.neighbors(rootNode);

                pubSub.publish('chatInitiate', {
                    prompt: payload.prompt,
                    initial_cmap: {
                        rootNode: graphologyInstance.current?.getNodeAttribute(rootNode, "name"),
                        childNodes: neighbors?.map(node => graphologyInstance.current?.getNodeAttribute(node, "name")) as string[],
                    }
                });
            });

            await directStreamParser(reader, (chunk: string) => {
                try {
                    const parsedHierarchy = JSON.parse(chunk) as ConceptMap;
                    const { nodes, edges } = extractNodesAndEdges(parsedHierarchy);
                    setNodes(() => {
                        updateGraphState('nodeCache', [...nodes]);
                        return [...nodes];
                    });
                    setEdges(() => {
                        updateGraphState('edgeCache', [...edges]);
                        return [...edges];
                    });
                } catch (error) {
                    console.error("Skipping invalid JSON chunk");
                }
            });

            /* let rootNodeSet = false;
            await flatStreamParser(reader, (payload) => {
                
                if (payload) {
                    const currentNode: INode = createNewNode(payload);
                    setNodes(nodes => {
                        if (!rootNodeSet) {
                            rootNodeSet = true;
                            setActiveTopic(payload);
                            const rootNode = createNewNode(payload, 'root');
                            updateGraphState('selectedNode', rootNode);
                            updateGraphState('currentRoot', rootNode);
                            updateGraphState('activeNode', rootNode);
                            updateGraphState('nodeCache', [...nodes, rootNode]);
                            return [...nodes, rootNode];
                        } else {
                            const mappedNodes = nodes.map((node) => {
                                const { currentRoot } = getGraphState();
                                if (node.id == currentRoot.id) {
                                    node.data.outgoing += 1;
                                }
                                return node;
                            });

                            updateGraphState('nodeCache', [...mappedNodes, currentNode]);
                            return [...mappedNodes, currentNode];
                        }
                    });

                    setEdges(edges => {
                        const { currentRoot } = getGraphState();
                        if (currentRoot.id != currentNode.id) {
                            const newEdge: IEdge = {
                                id: sha256.hex(`${currentRoot.name.replace(" ", "").toLowerCase()}->${currentNode.name.replace(" ", "").toLowerCase()}`),
                                source: currentRoot.id as string,
                                target: currentNode.id as string,
                                data: {
                                    timestamp: new Date().toISOString()
                                }
                            };
                            updateGraphState('edgeCache', [...edges, newEdge]);
                            return [...edges, newEdge];
                        } else {
                            return [...edges];
                        }
                    });
                }
            }); */
        } else {
            cmapInitAbortController.abort('An error occurred while initializing cmap');
            throw new Error('Null response reader');
        }
    }, [cmapMetadata, payload, triggerGraphChange, setNavMode]);

    const loadConceptMap = useCallback(async () => {
        const response = await (await neoFetchClient(`/graph/${cmapMetadata.id}`)).json();
            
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

        const rootNode = newNodes[0];
        setActiveTopic(rootNode.name);
        updateGraphState('selectedNode', rootNode);
        if (rootNode.data['explained']) {
            pubSub.publish('fetchDocuments');
        }

        setNodes(newNodes);
        setEdges(newEdges);
        triggerGraphChange();
    }, [cmapMetadata, triggerGraphChange]);

    // Graph Creation Utils
    function createNewNode(name: string, type: 'root' | 'related' = 'related'): INode {
        const { selectedNode } = getGraphState();
        const node_id = sha256.hex(name.replace(" ", "").toLowerCase());

        if (type == 'root') {
            return {
                id: node_id,
                name: name,
                data: {
                    name: name,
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
                    name: name,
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
                name: name,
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

    async function saveGraphChunk(cmap_id: string) {
        // map before saving, we don't want to save full fledged nodes
        // in source and target
        const { nodeCache, edgeCache } = getGraphState();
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
        updateGraphState('nodeCache', []);
        updateGraphState('edgeCache', []);
    };

    const updateNodes = useCallback(async () => {
        console.log('...updating nodes...');
        const { nodesToBeUpdatedCache } = getGraphState();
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

            updateGraphState('nodesToBeUpdatedCache', []);
        }
    }, [cmapMetadata]);

    async function updateEdges() {
        const { edgesToBeUpdatedCache } = getGraphState();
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
            updateGraphState('edgesToBeUpdatedCache', []);
        }
    }

    const handleNodeExpand = useCallback(async (event?: MouseEvent) => {
        event?.preventDefault();
        setGraphBusy(true);
        const { selectedNode, shortestPathToNode } = getGraphState();
        // we need to keep track of the current root node
        const currentRoot = updateGraphState('currentRoot', selectedNode);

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
                    triggerGraphChange();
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
                                    addToNodesToBeUpdatedCache(updateGraphState('currentRoot', node));
                                }
                                return node;
                            });

                            addToNodeCache(newNode);
                            return [...mappedNodes, newNode];
                        }
                        return nodes;
                    });
    
                    setEdges(edges => {
                        const { currentRoot } = getGraphState();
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
                        addToNodesToBeUpdatedCache(updateGraphState('currentRoot', currentRoot));
                        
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
    }, [cmapMetadata, nodes, nodeExpansionRequestAbortController, triggerGraphChange, updateNodes]);

    function handleNodeExplain(event: MouseEvent) {
        event.preventDefault();

        // set tab state
        pubSub.publish('changeTab', 'explanation');

        const to = setTimeout(() => {
            setActiveNode(getGraphState().selectedNode);
            const { activeNode, shortestPathToNode } =  getGraphState();

            if (activeNode != null) {
                pubSub.publish('nodeExplain', {
                    main_topic: cmapMetadata.name,
                    topic: activeNode.name,
                    field: cmapMetadata.field,
                    concept_hierarchy: shortestPathToNode.map((p: any) => p.name)
                });
            } else throw new Error('No active node found');

            clearTimeout(to);
        }, 0);
    }

    function setActiveTopic(topic: string) {
        pubSub.publish('setActiveTopic', topic);
    }

    function handleEdgePeek(event: MouseEvent): {edgePeekPayload: EdgePeekDTO, edgePeekTitle: string, selectedLink: IEdge} {
        event.preventDefault();
        pubSub.publish('setGraphBusy', true);
        const { selectedLink } = getGraphState();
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
        pubSub.publish('setGraphBusy', true);
        const { selectedNode } = getGraphState();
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

    // Data loader
    useEffect(() => {
        if (navMode == 'create') {
            initializeConceptMap();
        } else if (navMode == 'read' || !navMode) {
            loadConceptMap();
        }

    }, [navMode, initializeConceptMap, loadConceptMap]);

    const zoomToRootNode = useCallback(() => {
        const root_node = nodes.filter(node => node.data.is_root)[0];
        if (root_node) {
            const to = setTimeout(() => {
                zoomToNode(root_node);
                clearTimeout(to);
            }, 400);
        }
    }, [nodes]);

    useEffect(() => {

        let unsubscribeGraphBusy: () => void;

        if (!initialized) {
            // Graph configuration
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
                zoomToRootNode();
                setInitialized(true);
            }

            // Subscriptions
            unsubscribeGraphBusy = pubSub.subscribe('setGraphBusy', (busy) => {
                if (busy) {
                    graphContainerRef.current?.classList.add('pointer-events-none');
                } else {
                    graphContainerRef.current?.classList.remove('pointer-events-none');
                }
            });
        }
        
        const unsubscribeNodeUpdateTrigger = pubSub.subscribe('triggerNodeUpdate', () => {
            updateNodes();
        });

        const { element, resizeObserver } = setResizeObserver();
        
        // cleanup
        return () => {
            unsubscribeGraphBusy?.();
            unsubscribeNodeUpdateTrigger?.();

            if (element) {
                resizeObserver?.unobserve(element);
            }
            resizeObserver?.disconnect();
        }
    }, [initialized, updateNodes, zoomToRootNode]);

    // Subscribers that always update
    useEffect(() => {
        const unsubscibeNodeLinkClick = pubSub.subscribe('nodeLinkClick', (nodeName: string) => {
            const node = nodes.find(node => node.name == nodeName);
            if (node) {
                pubSub.publish('triggerNodeSelection', node);
            }
        });

        const unsubscribeNodeExpand = pubSub.subscribe('nodeExpand', () => {
            const { selectedNode } = getGraphState();
            if (!Object.hasOwn(selectedNode?.data, 'expanded') || !selectedNode?.data['expanded']) {
                handleNodeExpand();
            }
        });

        return () => {
            unsubscribeNodeExpand();
            unsubscibeNodeLinkClick();
        }

    }, [handleNodeExpand, nodes]);

    // GRAPHOLOGY
    useEffect(() => {
        if (graphChangeSignal > 0) {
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

            if (graphologyInstance.current) {
                updateGraphState('graphologyInstance', graphologyInstance.current);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [graphChangeSignal]);

    // Utilities
    function setResizeObserver(): {element: HTMLElement | null, resizeObserver: ResizeObserver | null} {
        const graphContainerElement: HTMLElement | null = document.getElementById('graph_container');
        let resizeObserver: ResizeObserver | null = null;

        const stateSetter = debounce((contentRect: any) => {
            setDim({width: contentRect.width, height: contentRect.height});
        }, 100);

        resizeObserver = new ResizeObserver((entries) => {
            const observedEntry = entries.filter(entry => entry.target.id == graphContainerElement?.id)[0];
            stateSetter(observedEntry.contentRect.toJSON());
        });
        
        if (graphContainerElement) {
            resizeObserver.observe(graphContainerElement);
        }

        return {element: graphContainerElement, resizeObserver: resizeObserver};
    }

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
        pubSub.publish('setGraphBusy', busy);
    }

    function groupNodesByPartition(nodes: Record<string, number>): string[][] {
        const partitions = Object.entries(nodes).reduce<Record<number, string[]>>(
          (acc, [nodeId, partition]) => {
            if (!acc[partition]) {
              acc[partition] = [];
            }
            acc[partition].push(nodeId);
            return acc;
          },
          {}
        );
      
        return Object.values(partitions);
      }      

    // Debugging
    function __handleShowState() {
        const graph = graphologyInstance.current;
        const deets = louvain.detailed(graph, {
            resolution: 0.4
        });
        const groupedNodes = groupNodesByPartition(deets.communities).map(group => {
            return group.map(nodeId => {
                const node = graph.getNodeAttributes(nodeId);
                return {
                    id: nodeId,
                    name: node.name,
                    x: node.x,
                    y: node.y,
                }
            });
        });
        
        updateGraphState('communities', groupedNodes);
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