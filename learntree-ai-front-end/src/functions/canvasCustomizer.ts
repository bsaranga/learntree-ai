import { NodeObject } from "react-force-graph-2d";
import GraphNode from "../models/graphModels/graphNode";

export default function canvasCustomizer(node: NodeObject, ctx: CanvasRenderingContext2D, scale: number) {
	ctx.imageSmoothingQuality = "high";
	// Text
	ctx.font = `${8/(1.2*Math.sqrt(scale))}px Sans-Serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "ideographic";
	ctx.fillText(`${(node as GraphNode).name}`, node.x as number, node.y as number - 2);
	
	// Circle
	const circle = new Path2D();
	circle.arc(node.x as number, node.y as number, 3/(Math.sqrt(scale)), 0, 2*Math.PI, false);
	ctx.fillStyle = "#3977d7";
	ctx.fill(circle);
	
	ctx.fillStyle = "black";
}