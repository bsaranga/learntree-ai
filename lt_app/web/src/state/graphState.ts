import { IEdge, INode } from "@/interfaces/graph";

let globalGraphState: GraphState | null = null;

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
    activeNode: INode | null; // this is different from selectedNode, it will be kept in state until deliberately discarded
    activeLink: IEdge | null;
    activeSelectionType: "node" | "edge" | null;
    selectedNode: INode | null; // this is volatile, it will be discarded when the user clicks on another node/edge or background
    selectedLink: IEdge | null;
    shortestPathToNode: any;
    labelSwitch: boolean;
    graphLoaded: boolean;
    peekSnippet: string;
}

function initializeEphemeralGraphState() {
    globalGraphState = {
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
        activeNode: null,
        activeLink: null,
        activeSelectionType: null,
        selectedNode: null,
        selectedLink: null,
        shortestPathToNode: null,
        labelSwitch: false,
        graphLoaded: false,
        peekSnippet: ""
    }
}

function removeEphemeralGraphState() {
    globalGraphState = null;
}

function getEphemeralGraphState(): GraphState {
    return globalGraphState ?? {} as GraphState;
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

function setActiveNode(activeNode: INode | null) {
    const graphState = getEphemeralGraphState();
    if (graphState.activeNode == null) {
        graphState.activeNode = activeNode;
    } else throw new Error("Illegal: activeNode is already set, make sure to reset it before setting a new one");
}

function resetActiveNode() {
    const graphState = getEphemeralGraphState();
    graphState.activeNode = null;
}

function setActiveLink(activeLink: IEdge | null) {
    const graphState = getEphemeralGraphState();
    if (graphState.activeLink == null) {
        graphState.activeLink = activeLink;
    } else throw new Error("Illegal: activeLink is already set, make sure to reset it before setting a new one");
}

function resetActiveLink() {
    const graphState = getEphemeralGraphState();
    graphState.activeLink = null;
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
    __setPeekSnippet,
    setActiveNode,
    setActiveLink,
    resetActiveNode,
    resetActiveLink
}