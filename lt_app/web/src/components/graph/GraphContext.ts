import { IEdge, INode } from "@/interfaces/graph";
import { createContext } from "react";

interface IGraphContext {
    cmap_name: string,
    cmap_field: string,
    nodes: INode[],
    edges: IEdge[],
    graphDimensions: {
        width: number | null,
        height: number | null
    },
    zoomToNode: ((node: any) => void) | null,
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
    zoomToNode: null,
});