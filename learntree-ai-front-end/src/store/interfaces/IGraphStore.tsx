import { LinkObject } from "react-force-graph-2d";
import GraphNode from "../../models/graphModels/graphNode";

interface IGraphStore {
    nodes: GraphNode[],
    edges: LinkObject[],
    activeNode: GraphNode | null,
    rootSource: string | null,
    currentLinkCount: number
}

export default IGraphStore;