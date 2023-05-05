import { NodeObject } from "react-force-graph-2d";

interface GraphNode extends NodeObject {
	index?: number | undefined;
	connections?: number,
	incoming?: number,
	outgoing?: number,
	radius?: number,
	name: string,
}

export default GraphNode;