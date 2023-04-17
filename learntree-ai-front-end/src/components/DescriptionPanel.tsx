import GraphNode from "../models/graphModels/graphNode";
import "katex/dist/katex.min.css";
import Latex from "react-latex-next";

interface IDescriptionPanelProps {
    activeNode: GraphNode,
    descriptionType: string,
    description: string
	height: number
}

export default function DescriptionPanel(props: IDescriptionPanelProps) {
	const { activeNode } = props;
	const { descriptionType } = props;
	const { description } = props; 

	return (
		<div className="bg-slate-200 w-auto px-12 py-6 text-left overflow-y-scroll" style={{height: `${props.height}rem`}}>
			<div className="flex items-start gap-1 mb-5">
				<div className="text-2xl">{activeNode?.name}</div>
				<div className="italic text-xs text-blue-800">({descriptionType})</div>
			</div>
			<Latex>{description}</Latex>
		</div>
	);
}