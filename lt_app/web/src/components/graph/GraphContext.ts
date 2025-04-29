import { NodePeekDTO } from "@/dtos/request/nodepeek";
import { IEdge, INode } from "@/interfaces/graph";
import { createContext, MouseEvent } from "react";

interface IGraphContext {
    cmap_name: string,
    cmap_field: string,
    nodes: INode[],
    edges: IEdge[],
    graphDimensions: {
        width: number | null,
        height: number | null
    },
    zoomToNode: (node: any) => void,
    zoomToFit: (node1: any, node2: any) => void,
    handleNodeExpand: (event: MouseEvent) => Promise<void>,
    handleNodeExplain: (event: MouseEvent) => void,
    handleNodePeek: (event: MouseEvent) => { nodePeekPayload: NodePeekDTO, selectedNode: INode },
    handleEdgePeek: (event: MouseEvent) => any,
    getShortestPathToNode: (node: any) => void,
    updateNodes: () => Promise<void>,
}

export const GraphContext = createContext<IGraphContext>({
    cmap_name: "",
    cmap_field: "",
    nodes: [],
    edges: [],
    graphDimensions: {
        width: null,
        height: null
    },
    zoomToNode: () => {},
    zoomToFit: () => {},
    handleNodeExpand: async () => {},
    handleNodeExplain: () => {},
    handleNodePeek: () => ({nodePeekPayload: {} as NodePeekDTO, selectedNode: {} as INode}),
    handleEdgePeek: () => {},
    getShortestPathToNode: () => {},
    updateNodes: async () => {}
});