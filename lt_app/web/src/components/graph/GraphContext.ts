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
    handleNodeExpand: (event: MouseEvent) => Promise<void>,
    handleNodeExplain: (event: MouseEvent) => void,
    handleNodePeek: (event: MouseEvent) => void,
    handleEdgePeek: (event: MouseEvent) => void,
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
    handleNodeExpand: async () => {},
    handleNodeExplain: () => {},
    handleNodePeek: () => {},
    handleEdgePeek: () => {},
});