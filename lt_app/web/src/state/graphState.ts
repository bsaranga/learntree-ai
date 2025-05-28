import { IEdge, INode } from "@/interfaces/graph";
import { default as Graph } from 'graphology'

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
    peekSnippet: string;
    graphologyInstance: Graph | null;
    communities: {id: string, name: string, x: number, y: number}[][] | null;
    isDarkMode: boolean;
    initializing: boolean;
}

function initializeGraphState() {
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
        peekSnippet: "",
        graphologyInstance: null,
        communities: null,
        isDarkMode: false,
        initializing: false
    }
}

function removeGraphState() {
    globalGraphState = null;
}

function getGraphState(): GraphState {
    return globalGraphState ?? {} as GraphState;
}

function setCmapMetadata(cmapId: string, cmapName: string, cmapField: string) {
    const graphState = getGraphState();
    graphState.cmapId = cmapId;
    graphState.cmapName = cmapName;
    graphState.cmapField = cmapField;
    return { cmapId, cmapName, cmapField };
}

function addToNodeCache(node: INode) {
    const graphState = getGraphState();
    graphState.nodeCache.push(node);
}

function addToEdgeCache(edge: IEdge) {
    const graphState = getGraphState();
    graphState.edgeCache.push(edge);
}

function addToNodesToBeUpdatedCache(node: INode) {
    const graphState = getGraphState();
    graphState.nodesToBeUpdatedCache.push(node);
}

function addToEdgesToBeUpdatedCache(edge: IEdge) {
    const graphState = getGraphState();
    graphState.edgesToBeUpdatedCache.push(edge);
}

function setActiveNode(activeNode: INode | null) {
    const graphState = getGraphState();
    if (graphState.activeNode == null) {
        graphState.activeNode = activeNode;
    } else throw new Error("Illegal: activeNode is already set, make sure to reset it before setting a new one");
}

function resetActiveNode() {
    const graphState = getGraphState();
    graphState.activeNode = null;
}

function setActiveLink(activeLink: IEdge | null) {
    const graphState = getGraphState();
    if (graphState.activeLink == null) {
        graphState.activeLink = activeLink;
    } else throw new Error("Illegal: activeLink is already set, make sure to reset it before setting a new one");
}

function resetActiveLink() {
    const graphState = getGraphState();
    graphState.activeLink = null;
}

function updateGraphState<T extends keyof GraphState>(key: T, value: GraphState[T]) {
    const graphState = getGraphState();
    graphState[key] = value;
    return value;
}

export {
    initializeGraphState,
    removeGraphState,
    getGraphState,
    updateGraphState,
    setCmapMetadata,
    addToNodeCache,
    addToEdgeCache,
    addToNodesToBeUpdatedCache,
    addToEdgesToBeUpdatedCache,
    setActiveNode,
    setActiveLink,
    resetActiveNode,
    resetActiveLink
}