import GraphNode from "../models/graphModels/graphNode";
import "katex/dist/katex.min.css";
import { useEffect, useRef } from "react";
import Latex from "react-latex-next";
import configuration from "../assets/config.json";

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

	const descriptionRef = useRef<HTMLDivElement>(null);
	const latexRef = useRef(null);

	function __debug__showLatexRef() {
		console.log(latexRef.current);
	}

	useEffect(() => {
		(descriptionRef.current as HTMLDivElement).scrollTop = (descriptionRef.current as HTMLDivElement).scrollHeight;
	}, [description]);

	return (
		<div ref={descriptionRef} className="bg-slate-200 w-auto px-12 py-6 text-left overflow-y-scroll" style={{height: `${props.height}rem`}}>
			<div className="flex items-start gap-1 mb-5">
				<div className="text-2xl">{activeNode?.name}</div>
				<div className="italic text-xs text-blue-800">({descriptionType})</div>
			</div>
			<Latex ref={latexRef}>{description}</Latex>
			{ configuration.debug_mode && <button onClick={__debug__showLatexRef} className="bg-slate-300 px-2 rounded-md">Log Latex Ref</button> }
		</div>
	);
}