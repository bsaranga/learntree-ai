'use client'

import './graphoverrides.css'

// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { default as Graph } from 'graphology'
import chroma from 'chroma-js'
import { GraphTitle } from "./GraphUtils"
import GenAIModel from "@/enums/genAIModels"
import { ForceGraph2D } from "react-force-graph"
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
import GraphOverlay, { ShowHideOptions } from './GraphOverlay'
import { globalBlurEvent, nodeExplainEvent, nodePeekEvent, nodeSearchBeginEvent, setActiveTopicEvent, setGraphBusyEvent, zoomToNodeEvent } from '@/events/customEvents'
import { bidirectional } from 'graphology-shortest-path'
import flatStreamParser from '@/parsers/flatStreamParser'
import { NodePeekDTO } from '@/dtos/request/nodepeek'
import { GraphContext } from './GraphContext'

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

type NodeTypes = 'root' | 'leaf' | 'shared' | 'hub' | 'sink' | undefined;

export default function GraphView({cmapMetadata}: {cmapMetadata: CmapMetadata}) {

    // Graph utility functions
    function getNodeColorByType(type: NodeTypes) {
        switch (type) {
            case 'root':
                return '#EF6F89'
            case 'hub':
                return '#DF8993'
            case 'shared':
                return '#C98AD6'
            case 'sink':
                return '#C195D6'
            case 'leaf':
                return '#9EAADA'
            default:
                return '#715D5D'
        }
    }

    function getNodeType(nodeData: any, id:string): NodeTypes {
        
        if (Object.hasOwn(nodeData, "is_root") && nodeData.is_root) {
            return 'root'
        }

        if (nodeData.outgoing == 0 && nodeData.incoming == 1) {
            // LEAF NODES
            return 'leaf'
        }
        else if (nodeData.incoming == 1 && nodeData.outgoing == 1) {
            // SHARED NODES
            return 'shared'
        } else if (nodeData.outgoing > nodeData.incoming || nodeData.outgoing == nodeData.incoming) {
            // HUBS
            return 'hub'
        } else if (nodeData.incoming > nodeData.outgoing) {
            // SINKS
            return 'sink'
        }

        return undefined
    }

    function getNodeColorByAction(action: string, color: string) {
        switch (action) {
            case 'hover':
                return chroma(color).brighten(0.25).hex()
            case 'select':
                return chroma(color).brighten(0.25).hex()
            default:
                return color
        }
    }

    function getFontStyleByType(type: NodeTypes) {
        switch (type) {
            case 'leaf':
                return '8px Arial'
            case 'shared':
                return '10px Arial'
            case 'hub':
                return 'bold 10px Arial'
            case 'root':
                return 'bold 16px Arial'
            case 'sink':
                return '10px Arial'
            default:
                return '10px Arial'
        }
    }
    
    function renderNodeHoverActions() {
        if (graphRef.current && (selectedNode.current || selectedLink.current)) {
            
            let screenCoords = null;

            if (activeSelectionType.current == 'node') {
                screenCoords = graphRef.current.graph2ScreenCoords(selectedNode.current.x, selectedNode.current.y);
            } else if (activeSelectionType.current == 'edge') {
                const linkMidPoint = getMidPointBetweenNodes(selectedLink.current.source, selectedLink.current.target);
                screenCoords = graphRef.current.graph2ScreenCoords(linkMidPoint.x, linkMidPoint.y);
            }

            if (contextMenu.current && screenCoords) {
                const clientRect = contextMenu.current.getBoundingClientRect();
                contextMenu.current.style.translate = `${Number(screenCoords.x) - (clientRect.width/2)}px ${Number(screenCoords.y) - (clientRect.height/2)}px`;
            }
        }

        if (graphRef.current && selectedNode.current) {
            const selectedNodeCoords = graphRef.current.graph2ScreenCoords(selectedNode.current.x, selectedNode.current.y);
            
            if (peekerRef.current) {
                const clientRect = peekerRef.current.getBoundingClientRect();
                peekerRef.current.style.translate = `${Number(selectedNodeCoords.x) - (clientRect.width/2)}px ${Number(selectedNodeCoords.y) + 20}px`;
            }
        }
    }

    function getMidPointBetweenNodes(node1: any, node2: any) {
        const midX = (node1.x + node2.x) / 2;
        const midY = (node1.y + node2.y) / 2;
        return { x: midX, y: midY };
    }

    function drawCurvedLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, curvature: number) {
        // Clamp curvature between 0 and 1
        curvature = Math.max(0, Math.min(1, curvature));
    
        // Midpoint between start and end
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
    
        // Direction perpendicular to the line (normalized)
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.hypot(dx, dy);
        const nx = -dy / length;
        const ny = dx / length;
    
        // Maximum offset for full arc: half the distance between points
        const maxOffset = length / 2;
    
        // Control point for Bézier curve
        const cx = mx + curvature * maxOffset * nx;
        const cy = my + curvature * maxOffset * ny;
    
        // Draw the curve
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
    }

    function linkCanvasCustomizer(link: any, ctx: CanvasRenderingContext2D, scale: number) {
        const sourceNode = nodes.find(node => node.id == link.source.id);
        const targetNode = nodes.find(node => node.id == link.target.id);
        
        if (sourceNode && targetNode) {
            ctx.lineWidth = 1.56 / Math.sqrt(scale);
            ctx.strokeStyle = getLinkColor(link);
            ctx.fillStyle = getLinkColor(link);

            const curvature = linkCurvatureCalc(link);
            
            drawCurvedLine(ctx, sourceNode.x, sourceNode.y, targetNode.x, targetNode.y, curvature);
        }
    }

    function nodeCanvasCustomizer(
        node: any,
        ctx: CanvasRenderingContext2D,
        scale: number
    ) {
        
        renderNodeHoverActions();

        if (Object.hasOwn(node, 'data')) {
            let textY = 0;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";

            const defaultRadius = 3;
            const nodeType = getNodeType(node.data, node.id);
            
            let currentNodeAction = 'none';

            if (hoveredNode.current?.id == node.id) {
                currentNodeAction = 'hover';
            } else if (selectedNode.current?.id == node.id) {
                currentNodeAction = 'select';
            }
        
            // Circle
            const bgCircle = new Path2D();
            const circle = new Path2D();
            const peekedBgCircle = new Path2D();

            const averageConnectionSize = (Math.pow(node.data.outgoing, 2.0) + Math.pow(node.data.incoming, 2.0)) / 2;
            const radius = (defaultRadius + 10*Math.log10(averageConnectionSize + 1)) / Math.sqrt(scale);

            // add the radius
            node.data = {...node.data, radius};

            const outer_radius = radius + 5/Math.sqrt(scale);
            const peeked_radius = radius + 4/Math.sqrt(scale);

            node.data = {...node.data, outer_radius};

            bgCircle.arc(
                node.x as number,
                node.y as number,
                node.data.peeked ? outer_radius + 1.5 : outer_radius,
                0,
                2 * Math.PI,
                false
            )

            peekedBgCircle.arc(
                node.x as number,
                node.y as number,
                peeked_radius,
                0,
                2 * Math.PI,
                false
            )

            if (selectedNode.current?.id == node.id) {
                ctx.fillStyle = chroma(getNodeColorByType(nodeType)).brighten(0.9).saturate(-0.2).hex();
                ctx.fill(bgCircle);
            }

            if (node.data.peeked) {
                ctx.fillStyle = chroma.mix(getNodeColorByType(nodeType), 'rgb(154 212 191)', 0.5, 'rgb').brighten(0.66).desaturate(0.25).hex();
                ctx.fill(peekedBgCircle);
            }

            circle.arc(
                node.x as number,
                node.y as number,
                radius,
                0,
                2 * Math.PI,
                false
            )
            
            if (nodeType == 'leaf') {
                textY = 10;
            }

            ctx.font = getFontStyleByType(nodeType);
            ctx.fillStyle = getNodeColorByAction(currentNodeAction, getNodeColorByType(nodeType));
            ctx.fill(circle);
        
            // Text
            const textOpacity = 1 - 0.1*(1 / Math.pow(scale, 2));
            labelSwitch.current = textOpacity < 0.5;
		    ctx.fillStyle = `rgba(0,0,0,${textOpacity})`;
            ctx.textAlign = "center";
            ctx.textRendering = 'optimizeLegibility';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${(node as INode).name}`, node.x as number, (node.y as number + textY));
        }
    }

    function linkCurvatureCalc(link: any) {
        let min = 0;
        let max = 1;
        const scale = 0.00015;

        if (Object.hasOwn(link, 'target')) {
            const averageLength = (new String(link.source.name).length + new String(link.target.name).length) / 2;
            const txtPow = scale * Math.pow(averageLength, 2);
            min = Math.min(min, txtPow);
            max = Math.max(max, txtPow);
            if (min == max) {
                return 0;
            } else {
                return (txtPow - min) / (max - min);
            }
        }

        return 0
    }

    function getShortestPathToNode(node: any) {
        const rootNode = nodes.filter(n => n.data.is_root)[0];
        const path = bidirectional(graphologyInstance.current, rootNode.id, node.id);

        if (path) {
            return nodes.filter(n => path.includes(n.id)).map(n => ({id: n.id, name: n.name}));
        }
        
        return null;
    }

    function getLinkColor(link: any) {
        // color shortest-path
        if (shortestPathToNode.current) {
            if (shortestPathToNode.current.some((n: any) => n.id == link.source.id) && shortestPathToNode.current.some((n: any) => n.id == link.target.id)) {
                return '#EF6F89';
            }
        }

        if (hoveredLink.current && hoveredLink.current.id == link.id) {
            return '#3584A3'
        }

        if (selectedLink.current && selectedLink.current.id == link.id) {
            return '#19249F'
        }

        if (Object.hasOwn(link.data, 'peeked') && link.data.peeked) {
            return '#959595'
        }
        
        // default color
        return '#D8D8D8'
    }

    function resetSelections() {
        selectedNode.current = null;
        hoveredNode.current = null;
        hoveredLink.current = null;
        selectedLink.current = null;
        shortestPathToNode.current = null;
        activeSelectionType.current = null;
        graphOverlayRef.current.hide();
        publishEvent(createCustomEvent(globalBlurEvent, {}));
    }

    function zoomToNode(node: any) {
        const {x, y} = node;
        graphRef.current.zoom(2, 1000);
        graphRef.current.centerAt(x, y, 1000);
    }

    function zoomToFit(node1: any, node2: any) {
        graphRef.current.zoomToFit(1000, 50, (node: any) => {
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

    const cmapId = useRef<string>(cmapMetadata.id);
    const graphRef = useRef<any>(null);
    const graphContainerRef = useRef<HTMLDivElement>(null);
    
    // the root changes during each node expansion
    const currentRoot = useRef<any>({});

    const nodeIds = useRef<string[]>([]);
    const nodeCache = useRef<INode[]>([]);
    const edgeCache = useRef<IEdge[]>([]);
    const nodesToBeUpdatedCache = useRef<INode[]>([]);
    const edgesToBeUpdatedCache = useRef<IEdge[]>([]);

    const hoveredNode = useRef<any>(null);
    const hoveredLink = useRef<any>(null);
    const selectedNode = useRef<any>(null);
    const selectedLink = useRef<any>(null);
    const activeSelectionType = useRef<"node"|"edge"|null>(null);

    const shortestPathToNode = useRef<any>(null);
    const graphOverlayRef = useRef<any>(null);
    const contextMenu = useRef<HTMLDivElement>(null);
    const peekerRef = useRef<HTMLDivElement>(null);
    const labelSwitch = useRef<boolean>(false);
    const graphLoaded = useRef<boolean>(false);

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
    function createNewNode(name: string, type: 'root' | 'related' = 'related'):INode {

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

        if (selectedNode.current) {
            const [insX, insY] = randomPointOnCircle(selectedNode.current.x, selectedNode.current.y, 5);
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

        const subGraphDTO: SubGraphDTO = {
            cmap_id: cmap_id,
            graph_data: {
                nodes: nodeCache.current.map(node => ({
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
                edges: edgeCache.current.map(edge => ({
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
        nodeCache.current = [];
        edgeCache.current = [];
    };

    async function updateNodes() {
        if (nodesToBeUpdatedCache.current) {
            const mappedNodes: Node[] = nodesToBeUpdatedCache.current.map((node: INode) => ({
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

            nodesToBeUpdatedCache.current = [];
        }
    }

    async function updateEdges() {
        if (edgesToBeUpdatedCache.current) {
            const mappedEdges: any[] = edgesToBeUpdatedCache.current.map((edge: IEdge) => ({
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
            edgesToBeUpdatedCache.current = [];
        }
    }

    async function handleNodeExpand(event: MouseEvent): Promise<void> {
        event.preventDefault();
        setGraphBusy(true);
        // we need to keep track of the current root node
        currentRoot.current = selectedNode.current;

        const expandNodePayload: ExpandNodeDTO = {
            metadata: {
                cmap_id: cmapMetadata.id,
                title: cmapMetadata.name,
                field: cmapMetadata.field
            },
            selected_node: currentRoot.current.name,
            num_sub_concepts: 5,
            concept_hierarchy: shortestPathToNode.current.map((p: any) => p.name),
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
                                if (node.id == currentRoot.current.id) {
                                    // in-memory changes
                                    node.data.outgoing += 1;
                                    node.data.timestamp = new Date().toISOString();
                                    node.data['expanded'] = true;

                                    // persist changes
                                    currentRoot.current = node;
                                    nodesToBeUpdatedCache.current.push(currentRoot.current);
                                }
                                return node;
                            });
                            nodeCache.current.push(newNode);
                            return [...mappedNodes, newNode];
                        }
                        return nodes;
                    });
    
                    setEdges(edges => {
                        if (!existingNode) {
                            const newEdge: IEdge = createNewEdge(currentRoot.current, newNode);
                            edgeCache.current.push(newEdge);
                            return [...edges, newEdge];
                        }
                        
                        const reverseEdgeId = sha256.hex(`${existingNode.name.replace(" ", "").toLowerCase()}->${currentRoot.current.name.replace(" ", "").toLowerCase()}`);
                        
                        // check existing edge
                        if (edges.some(edge => edge.id === reverseEdgeId)) {
                            console.log(`edge between ${existingNode.name} and ${currentRoot.current.name} already exists`);
                            return edges;
                        }
                        
                        // add new edge between existing nodes
                        const newEdge: IEdge = createNewEdge(currentRoot.current, existingNode);

                        if (newEdge.source == newEdge.target) {
                            console.log('%cSELF LOOP DETECTED', 'color: red');
                            return edges;
                        }
                        
                        // update target node
                        existingNode.data['incoming'] += 1;
                        existingNode.data.timestamp = new Date().toISOString();
                        nodesToBeUpdatedCache.current.push(existingNode);
                        
                        // update source node
                        currentRoot.current.data['outgoing'] += 1;
                        currentRoot.current.data.timestamp = new Date().toISOString();
                        nodesToBeUpdatedCache.current.push(currentRoot.current);
                        
                        edgeCache.current.push(newEdge);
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
            publishEvent(createCustomEvent(zoomToNodeEvent, currentRoot.current));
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
            subscribe(zoomToNodeEvent, (event: CustomEvent<any>) => {
                const id = (event.detail as INode).id;
                const node = nodes.filter(node => node.id == id)[0];
                zoomToNode(node);
            })
        );

        allSubscribers.push(
            subscribe(nodeSearchBeginEvent, () => {
                graphOverlayRef.current.setNodeList(nodes.map(node => ({id: node.id, name: node.name})));
            })
        )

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
        
                            setNodes(nodes => {
                                if (type == 'root_concept') {
                                    currentRoot.current = createNewNode(payload, 'root');

                                    publishEvent(createCustomEvent(nodeExplainEvent, {
                                        main_topic: cmapMetadata.name,
                                        topic: payload,
                                        field: cmapMetadata.field,
                                        concept_hierarchy: []
                                    }));

                                    nodeCache.current = [...nodes, currentRoot.current];
                                    return [...nodes, currentRoot.current];
                                } else {
                                    const mappedNodes = nodes.map((node) => {
                                        if (node.id == currentRoot.current.id) {
                                            node.data.outgoing += 1;
                                        }
                                        return node;
                                    });

                                    nodeCache.current = [...mappedNodes, currentNode];
                                    return [...mappedNodes, currentNode];
                                }
                            });
        
                            setEdges(edges => {
                                if (type == 'related_concepts') {
                                    const newEdge: IEdge = {
                                        id: sha256.hex(`${currentRoot.current.name.replace(" ", "").toLowerCase()}->${currentNode.name.replace(" ", "").toLowerCase()}`),
                                        source: currentRoot.current.id as string,
                                        target: currentNode.id as string,
                                        data: {
                                            timestamp: new Date().toISOString()
                                        }
                                    };
                                    edgeCache.current = [...edges, newEdge]
                                    return [...edges, newEdge];
                                } else {
                                    edgeCache.current = [...edges];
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
            nodeIds.current = [...response.graph_data.nodes.map((node: Node) => node.id)];
        }

        if (initialized && nodes.length == 0 && edges.length == 0) {
            loadPostInit(cmapId.current);
        }

        if (!graphLoaded.current) {
            const root_node = nodes.filter(node => node.data.is_root)[0];
            if (root_node) {
                const to = setTimeout(() => {
                    publishEvent(createCustomEvent(zoomToNodeEvent, root_node));
                    clearTimeout(to);
                }, 400);
                graphLoaded.current = true;
            }
        }
    }, [initialized, nodes, edges])

    // Graph configuration
    useEffect(() => {
        if (initialized) {
            if (graphRef.current != null) {
                graphRef.current.d3Force('charge').strength(-100);
                graphRef.current.d3Force('link').distance((l: any) => {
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
        publishEvent(createCustomEvent(nodeExplainEvent, {
            main_topic: cmapMetadata.name,
            topic: selectedNode.current.name,
            field: cmapMetadata.field,
            concept_hierarchy: shortestPathToNode.current.map((p: any) => p.name)
        }));
    }

    function setActiveTopic(topic: string) {
        publishEvent(createCustomEvent(setActiveTopicEvent, topic));
    }

    function handleEdgePeek(event: MouseEvent) {
        event.preventDefault();
        const sourceNode = selectedLink.current.source;
        const targetNode = selectedLink.current.target;
        const payload = {
            topic: `${sourceNode.name} -> ${targetNode.name}`,
            field: cmapMetadata.field,
            node_1: sourceNode.name,
            node_2: targetNode.name,
            node_1_path: getShortestPathToNode(sourceNode)?.map((n: any) => n.name),
            node_2_path: getShortestPathToNode(targetNode)?.map((n: any) => n.name),
        }
        
        /* selectedLink.current.data['peeked'] = true;
        edgesToBeUpdatedCache.current.push(selectedLink.current);
        updateEdges().then(res => {
            publishEvent(createCustomEvent(setGraphBusyEvent, false));
        }); */

        publishEvent(createCustomEvent(setGraphBusyEvent, false));
    }

    function handleNodePeek(event: MouseEvent) {
        event.preventDefault();

        publishEvent(createCustomEvent<{nodePeekPayload: NodePeekDTO, selectedNode: any}>(nodePeekEvent, {
            nodePeekPayload: {
                topic: selectedNode.current.name,
                field: cmapMetadata.field,
                path: getShortestPathToNode(selectedNode.current)?.map((n: any) => n.name) ?? [],
            },
            selectedNode: selectedNode.current
        }));

        /* selectedNode.current.data['peeked'] = true;
        nodesToBeUpdatedCache.current.push(selectedNode.current);
        updateNodes().then(res => {
            publishEvent(createCustomEvent(setGraphBusyEvent, false));
        }); */
        publishEvent(createCustomEvent(setGraphBusyEvent, false));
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
            }}>
                <GraphTitle />
                <GraphOverlay
                    ref={graphOverlayRef} 
                    handleNodeExpand={handleNodeExpand}
                    handleNodeExplain={handleNodeExplain}
                    handleNodePeek={handleNodePeek}
                    handleEdgePeek={handleEdgePeek}
                    contextMenuRef={contextMenu}
                    peekerRef={peekerRef}
                />
            </GraphContext.Provider>
            <div ref={graphContainerRef} id="graph_container" className="bg-[#ffffff] h-full">
                {
                    (nodes.length > 0 && edges.length > 0) ?
                    <ForceGraph2D
                        ref={graphRef}
                        width={ dim.width ?? document.getElementById('graph_container')?.clientWidth }
                        height={ dim.height ?? document.getElementById('graph_container')?.clientHeight }
                        graphData={{ nodes: nodes, links: edges}}
                        nodeCanvasObject={nodeCanvasCustomizer}
                        linkCanvasObject={linkCanvasCustomizer}
                        minZoom={0.15}
                        maxZoom={2.5}
                        onZoom={z => {
                            graphOverlayRef.current.setZoomFactor(z.k);
                        }}
                        onNodeClick={(node: any) => {
                            resetSelections();

                            activeSelectionType.current = 'node';
                            selectedNode.current = node;
                            const options: ShowHideOptions = {
                                expanded: (node.data?.expanded || node.data?.is_root) ?? false,
                                explained: false,
                                type: 'node',
                                nodePeeked: Object.hasOwn(node.data, 'peeked') && node.data.peeked,
                            }

                            graphOverlayRef.current.show(options);
                            zoomToNode(node);
                            shortestPathToNode.current = getShortestPathToNode(node);
                        }}
                        onNodeHover={(node: any) => {
                            hoveredNode.current = node;
                        }}
                        onBackgroundClick={() => {
                            resetSelections();
                        }}
                        onLinkClick={(link: any) => {
                            resetSelections();
                            activeSelectionType.current = 'edge';
                            selectedLink.current = link;
                            const sourceNode = link.source;
                            const targetNode = link.target;
                            zoomToFit(sourceNode, targetNode);

                            const options: ShowHideOptions = {
                                expanded: false,
                                explained: false,
                                type: 'edge',
                                edgePeeked: Object.hasOwn(link.data, 'peeked') && link.data.peeked,
                            }
                            graphOverlayRef.current.show(options);
                        }}
                        onLinkHover={(link => {
                            hoveredLink.current = link;
                        })}
                        autoPauseRedraw={false}
                        nodeLabel={n => labelSwitch.current ? n.name : ''}
                        linkLabel={l => `${l.source.name} -> ${l.target.name}`}
                        d3VelocityDecay={0.44}
                        nodeRelSize={15}
                        linkColor={getLinkColor}
                        linkHoverPrecision={20}
                    />
                    : null
                }
            </div>
        </div>
    )
}