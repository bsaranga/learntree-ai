import { LinkObject } from "react-force-graph-2d";
import GraphNode from "../../models/graphModels/graphNode";

interface IGraphState {
    nodes: GraphNode[]
    edges: LinkObject[]
}

export default IGraphState;