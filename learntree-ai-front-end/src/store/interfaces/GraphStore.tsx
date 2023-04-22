import { LinkObject } from "react-force-graph-2d";
import GraphNode from "../../models/graphModels/graphNode";

interface GraphStore {
    nodes: GraphNode[]
    edges: LinkObject[]
}

export default GraphStore;