import { forwardRef, memo } from "react";
import GraphNode from "../models/graphModels/graphNode";
import ForceGraph2D, { LinkObject, NodeObject } from "react-force-graph-2d";
import canvasCustomizer from "../utilities/canvasCustomizer";

interface IGraphProps {
    nodes: GraphNode[],
    links: LinkObject[],
    onClick: (node: NodeObject, event: MouseEvent) => void,
    onRightClick: (node: NodeObject, event: MouseEvent) => void,
    onBackgroundClick: (event: MouseEvent) => void,
    canvasWidth: number,
    canvasHeight: number,
}

function __forceGraph (props: IGraphProps, ref: any) {
	
	const { nodes, links, onClick, onRightClick, canvasWidth, canvasHeight, onBackgroundClick } = props;
	return <ForceGraph2D graphData={{
		nodes: nodes,
		links: links
	}}
	ref={ref}
	nodeCanvasObject={canvasCustomizer}
	linkWidth={2}
	linkCurvature={l => {
		if (((l.target as GraphNode).connections as number) > 1)
			return 0.2;
		return 0;
	}}
	linkColor={l => {
		if (((l.target as GraphNode).connections as number) > 1)
			return "#fca2a2";
		return "#cccccc";
	}}
	linkDirectionalArrowRelPos={1} 
	linkDirectionalArrowLength={4}
	nodeVal={10}
	nodeRelSize={0.5}
	onNodeClick={onClick}
	onNodeRightClick={onRightClick}
	enableZoomInteraction={true}
	backgroundColor="#f4f4f4"
	autoPauseRedraw={true}
	width={canvasWidth}
	height={canvasHeight}
	onBackgroundClick={onBackgroundClick}
	cooldownTime={10000}
	onEngineTick={() => console.log("Tick")}
	onNodeHover={(node, prev) => console.log(node)}
	linkLineDash={(l) => {
		if ((l.target as GraphNode).outgoing == 0 && (l.target as GraphNode).incoming as number > 1) {
			return [0.5,0.5];
		}
		return [];
	}}
	/>;
}

const LTForceGraph = memo(forwardRef(__forceGraph));

export default LTForceGraph;