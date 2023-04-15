import { NodeObject } from "react-force-graph-2d";

interface GraphNode extends NodeObject {
	index?: number | undefined;
	name: string
}

export default GraphNode;