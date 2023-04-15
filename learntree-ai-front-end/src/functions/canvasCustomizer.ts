import { NodeObject } from "react-force-graph-2d";
import GraphNode from "../models/graphModels/graphNode";
import interpolateColor from "./gradientColor";

export default function canvasCustomizer(node: NodeObject, ctx: CanvasRenderingContext2D, scale: number) {
	ctx.imageSmoothingQuality = "high";
	
	// Circle
	const circle = new Path2D();
	const numConnections = (node as GraphNode).connections as number + 1;
	circle.arc(node.x as number, node.y as number, (3 * numConnections)/(Math.sqrt(scale)), 0, 2*Math.PI, false);
	ctx.fillStyle = interpolateColor("#0592f7", "#ffdd19",  (numConnections/12));
	ctx.fill(circle);
	
	ctx.fillStyle = "black";

	// Text
	ctx.font = `${8/(1.2*Math.sqrt(scale))}px Sans-Serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = (numConnections > 1) ? "middle" : "ideographic";
	ctx.fillText(`${(node as GraphNode).name}`, node.x as number, node.y as number - 2);
}