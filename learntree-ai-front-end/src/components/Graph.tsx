import { useRef, useState } from "react";
import GraphNode from "../models/graphModels/graphNode";
import ForceGraph2D, { ForceGraphMethods, LinkObject, NodeObject } from "react-force-graph-2d";
import canvasCustomizer from "../utilities/canvasCustomizer";
import IChatRequestModel from "../models/requestModels/IChatRequestModel";
import ContextMenu from "./ContextMenu";
import { HubConnection, HubConnectionState } from "@microsoft/signalr";
import LabelledCheckbox from "./base_components/LabelledCheckbox";
import IMainParamters from "../store/interfaces/IMainParams";

interface IGraphStateProps {
    formState: IMainParamters,
    includeEqn: boolean,
    connection: HubConnection,
    connectionState: HubConnectionState,
    payload: IChatRequestModel,
    descriptionType: string,
    graphNodes: GraphNode[],
    graphLinks: LinkObject[],
    activeNode: GraphNode,

    // styling props
    canvasWidth: number,
}

interface IGraphActionProps {
    setNodes: React.Dispatch<React.SetStateAction<GraphNode[]>>,
    setLinks: React.Dispatch<React.SetStateAction<LinkObject[]>>,
    setPayload: React.Dispatch<React.SetStateAction<IChatRequestModel>>,
    setRootSource: React.Dispatch<React.SetStateAction<string>>,
    setActiveNode: React.Dispatch<React.SetStateAction<GraphNode | undefined>>,
    setDescription: React.Dispatch<React.SetStateAction<string>>,
    setDescriptionType: React.Dispatch<React.SetStateAction<string>>
}

export default function Graph(stateProps: IGraphStateProps, actionProps: IGraphActionProps) {

	const graphRef = useRef<ForceGraphMethods>({} as ForceGraphMethods);

	const Connection = stateProps.connection;

	const { formState } = stateProps;
	const { includeEqn } = stateProps;
	const { payload } = stateProps;
	const { graphNodes } = stateProps;
	const { graphLinks } = stateProps;
	const { activeNode } = stateProps;

	const { setPayload } = actionProps;
	const { setRootSource } = actionProps;
	const { setActiveNode } = actionProps;
	const { setDescription } = actionProps;
	const { setDescriptionType } = actionProps;

	const [strictMode, setStrictMode] = useState<boolean>(false);
	const [contextMenuPos, setContextMenuPos] = useState<number[]>([]);
	const [contextMenuVisibility, setContextMenuVisibility] = useState<boolean>(false);

	function nodeClickHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		setPayload(prev => ({...prev, Concepts: [(node as GraphNode).name]}));
		setRootSource(node.id as string);
	}

	function contextMenuHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		
		setActiveNode(graphNodes.filter(n => n.id == node.id)[0]);
		setDescription("select an explanation option");

		const screenPos = graphRef.current.graph2ScreenCoords(node.x as number, node.y as number);
		setContextMenuPos([screenPos.x, screenPos.y]);
		setContextMenuVisibility(true);
	}

	// WebSocket Hub Invokers
	function invoke_explainLikeImFive(selectedNode: GraphNode) {
		const concept = payload.Concept;
		
		console.log(`Requesting for: ${concept}`);

		const filtered = graphLinks.filter(g => `${selectedNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${selectedNode.name} within the context of ${uptreeconcepts.join(" and ")} ${strictMode ? `strictly related to ${formState.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concept: subQuery,
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain,
				IncludeEquations: false
			};

			Connection.send("explainLikeImFive", transformedPayload)
				.catch(err => console.error(err));

		} else {
			Connection.send("explainLikeImFive", payload)
				.catch(err => console.error(err));
		}
	}

	function invoke_standardExplanation(selectedNode: GraphNode) {
		const concept = payload.Concept;
		
		console.log(`Requesting for: ${concept}`);

		const filtered = graphLinks.filter(g => `${selectedNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${selectedNode.name} within the context of ${uptreeconcepts.join(" and ")} ${strictMode ? `strictly related to ${formState.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concept: subQuery,
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain,
				IncludeEquations: includeEqn
			};

			Connection.send("standardExplanation", transformedPayload)
				.catch(err => console.error(err));

		} else {
			Connection.send("standardExplanation", payload)
				.catch(err => console.error(err));
		}
	}

	// DescriptionHandlers
	function eli5ExplanationHandler() {
		if (activeNode != null) {
			setDescription("");
			setDescriptionType("ELI5 Description");
			invoke_explainLikeImFive(activeNode);
		}
		setContextMenuVisibility(false);
	}

	function standardExplanationhandler() {
		if (activeNode != null) {
			setDescription("");
			setDescriptionType("Standard Description");
			invoke_standardExplanation(activeNode);
		}
		setContextMenuVisibility(false);
	}
    
	return (
		<>
			<ContextMenu eli5={eli5ExplanationHandler} standard={standardExplanationhandler} onPointerLeave={() => setContextMenuVisibility(false)} visibility={contextMenuVisibility} x={contextMenuPos[0]} y={contextMenuPos[1]} />
			<div className="absolute z-10 bottom-8 left-6">
				<LabelledCheckbox label="Strict" tooltip="Strict mode stays relevant to the initial topic" onCheck={(e) => setStrictMode(e.target.checked)}/>
			</div>
			<ForceGraph2D graphData={{
				nodes: graphNodes,
				links: graphLinks
			}}
			ref={graphRef}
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
			linkDirectionalArrowLength={5}
			nodeVal={1}
			onNodeHover={(n, pn) => {
				console.log(n);
				console.log(pn);
			}}
			onNodeClick={nodeClickHandler}
			onNodeRightClick={contextMenuHandler}
			enableZoomInteraction={true}
			backgroundColor="#f4f4f4"
			width={stateProps.canvasWidth}
			onBackgroundClick={() => setContextMenuVisibility(false)}
			/>
		</>
	);
}