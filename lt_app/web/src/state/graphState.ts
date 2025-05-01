import { IEdge, INode } from "@/interfaces/graph";

const graphStateKey = 'lt_emphemeral_graph_state';

interface GraphState {
    cmapId: string;
    cmapName: string;
    cmapField: string;
    currentRoot: any;
    nodeCache: INode[];
    edgeCache: IEdge[];
    nodesToBeUpdatedCache: INode[];
    edgesToBeUpdatedCache: IEdge[];
    hoveredNode: any;
    hoveredLink: any;
    selectedNode: any;
    selectedLink: any;
    activeSelectionType: "node" | "edge" | null;
    shortestPathToNode: any;
    labelSwitch: boolean;
    graphLoaded: boolean;
    peekSnippet: string;
}

function initializeEphemeralGraphState() {
    if (!Object.hasOwn(window, graphStateKey)) {
        (window as any)[graphStateKey] = {
            cmapId: "",
            cmapName: "",
            cmapField: "",
            currentRoot: {},
            nodeCache: [],
            edgeCache: [],
            nodesToBeUpdatedCache: [],
            edgesToBeUpdatedCache: [],
            hoveredNode: null,
            hoveredLink: null,
            selectedNode: null,
            selectedLink: null,
            activeSelectionType: null,
            shortestPathToNode: null,
            labelSwitch: false,
            graphLoaded: false,
            peekSnippet: ""
        } as GraphState;

        console.log('Graph state container initialized');
    }
}

function removeEphemeralGraphState() {
    if (Object.hasOwn(window, graphStateKey)) {
        delete (window as any)[graphStateKey];
        console.log('Graph state container removed');
    }
}

function getEphemeralGraphState(): GraphState {
    return (window as any)[graphStateKey];
}

function setCmapMetadata(cmapId: string, cmapName: string, cmapField: string) {
    const graphState = getEphemeralGraphState();
    graphState.cmapId = cmapId;
    graphState.cmapName = cmapName;
    graphState.cmapField = cmapField;
    return { cmapId, cmapName, cmapField };
}

function setCurrentRoot(currentRoot: any) {
    const graphState = getEphemeralGraphState();
    graphState.currentRoot = currentRoot;
    return currentRoot;
}

function setNodeCache(nodeCache: INode[]) {
    const graphState = getEphemeralGraphState();
    graphState.nodeCache = nodeCache;
}

function addToNodeCache(node: INode) {
    const graphState = getEphemeralGraphState();
    graphState.nodeCache.push(node);
}

function setEdgeCache(edgeCache: IEdge[]) {
    const graphState = getEphemeralGraphState();
    graphState.edgeCache = edgeCache;
}

function addToEdgeCache(edge: IEdge) {
    const graphState = getEphemeralGraphState();
    graphState.edgeCache.push(edge);
}

function setNodesToBeUpdatedCache(nodesToBeUpdatedCache: INode[]) {
    const graphState = getEphemeralGraphState();
    graphState.nodesToBeUpdatedCache = nodesToBeUpdatedCache;
}

function addToNodesToBeUpdatedCache(node: INode) {
    const graphState = getEphemeralGraphState();
    graphState.nodesToBeUpdatedCache.push(node);
}

function setEdgesToBeUpdatedCache(edgesToBeUpdatedCache: IEdge[]) {
    const graphState = getEphemeralGraphState();
    graphState.edgesToBeUpdatedCache = edgesToBeUpdatedCache;
}

function addToEdgesToBeUpdatedCache(edge: IEdge) {
    const graphState = getEphemeralGraphState();
    graphState.edgesToBeUpdatedCache.push(edge);
}

function setHoveredNode(hoveredNode: any) {
    const graphState = getEphemeralGraphState();
    graphState.hoveredNode = hoveredNode;
}

function setHoveredLink(hoveredLink: any) {
    const graphState = getEphemeralGraphState();
    graphState.hoveredLink = hoveredLink;
}

function setSelectedNode(selectedNode: any) {
    const graphState = getEphemeralGraphState();
    graphState.selectedNode = selectedNode;
    return selectedNode;
}

function setSelectedLink(selectedLink: any) {
    const graphState = getEphemeralGraphState();
    graphState.selectedLink = selectedLink;
    return selectedLink;
}

function setActiveSelectionType(activeSelectionType: "node" | "edge" | null) {
    const graphState = getEphemeralGraphState();
    graphState.activeSelectionType = activeSelectionType;
}

function setShortestPathToNode(shortestPathToNode: any) {
    const graphState = getEphemeralGraphState();
    graphState.shortestPathToNode = shortestPathToNode;
}

function setLabelSwitch(labelSwitch: boolean) {
    const graphState = getEphemeralGraphState();
    graphState.labelSwitch = labelSwitch;
}

function setGraphLoaded(graphLoaded: boolean) {
    const graphState = getEphemeralGraphState();
    graphState.graphLoaded = graphLoaded;
}

function __setPeekSnippet(nodePeekSnippet: string) {
    const graphState = getEphemeralGraphState();
    graphState.peekSnippet = nodePeekSnippet;
    return nodePeekSnippet;
}

export {
    initializeEphemeralGraphState,
    removeEphemeralGraphState,
    getEphemeralGraphState,
    setCmapMetadata,
    setCurrentRoot,
    setNodeCache,
    addToNodeCache,
    setEdgeCache,
    addToEdgeCache,
    setNodesToBeUpdatedCache,
    addToNodesToBeUpdatedCache,
    setEdgesToBeUpdatedCache,
    addToEdgesToBeUpdatedCache,
    setHoveredNode,
    setHoveredLink,
    setSelectedNode,
    setSelectedLink,
    setActiveSelectionType,
    setShortestPathToNode,
    setLabelSwitch,
    setGraphLoaded,
    __setPeekSnippet
}