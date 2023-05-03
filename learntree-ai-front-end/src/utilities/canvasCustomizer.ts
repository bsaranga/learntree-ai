import { NodeObject } from "react-force-graph-2d";
import GraphNode from "../models/graphModels/graphNode";
import interpolateColor from "./gradientColor";

export default function canvasCustomizer(node: NodeObject, ctx: CanvasRenderingContext2D, scale: number) {
	
	ctx.imageSmoothingQuality = "high";
	const outgoing_normalized = (node as GraphNode).outgoing as number + 1;
	const edgeNode = (node as GraphNode).incoming == 1 && (node as GraphNode).outgoing == 0;
	const convergentNode = (node as GraphNode).incoming as number > 1 && (node as GraphNode).outgoing == 0;

	// Circle
	const circle = new Path2D();

	circle.arc(node.x as number, node.y as number, (2.5 + 0.8*outgoing_normalized)/(Math.sqrt(scale)), 0, 2*Math.PI, false);
	const percentage = outgoing_normalized / 35;
	ctx.fillStyle = interpolateColor("#0592f7", "#ffdd19", (percentage > 1) ? 1 : percentage);
	ctx.fill(circle);

	if (edgeNode) {
		ctx.fillStyle = "#9673ff";
		ctx.fill(circle);
	}
	
	if (convergentNode) {
		ctx.fillStyle = "#e84a52";
		ctx.fill(circle);
	}
	
	// Text
	ctx.fillStyle = "black";
	const fontSize = (outgoing_normalized > 1) ? 10 : 8;
	ctx.font = `${fontSize/(1.2*Math.sqrt(scale))}px Sans-Serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = (outgoing_normalized > 1) ? "hanging" : "ideographic";
	ctx.fillText(`${(node as GraphNode).name}`, node.x as number, node.y as number - 2);
}