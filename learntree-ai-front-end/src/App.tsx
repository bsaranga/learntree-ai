import { KeyboardEvent, useEffect, useRef, useState } from "react";
import IChatRequestModel from "./models/requestModels/IChatRequestModel";
import Connection from "./services/signalRService";
import ForceGraph2D, { ForceGraphMethods, LinkObject, NodeObject } from "react-force-graph-2d";
import { HubConnectionState } from "@microsoft/signalr";
import GraphNode from "./models/graphModels/graphNode";
import cryptojs from "crypto-js";
import IConceptForm from "./models/forms/conceptForm";
import ContextMenu from "./components/ContextMenu";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import QueryBar from "./components/QueryBar";

import "katex/dist/katex.min.css";
import Latex from "react-latex-next";
import LabelledCheckbox from "./components/utils/LabelledCheckbox";

const debug = false;
		
export default function App() {

	const [payload, setPayload] = useState<IChatRequestModel>({
		ConnectionId: "",
		Concepts: [],
		Domain: ""
	});

	const latexStr = `Maxwell's equations are a set of four partial differential equations that describe the behavior of electric and magnetic fields in space. These equations are named after James Clerk Maxwell, a Scottish physicist who first formulated them in 1861.

	The four equations are:
	
		Gauss's Law for Electric Fields:
	
	$\\displaystyle \\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\epsilon_0}$
	
	where $\\mathbf{E}$ is the electric field, $\\rho$ is the charge density, and $\\epsilon_0$ is the electric constant (also known as the vacuum permittivity).
	
		Gauss's Law for Magnetic Fields:
	
	$\\displaystyle \\nabla \\cdot \\mathbf{B} = 0$
	
	where $\\mathbf{B}$ is the magnetic field.
	
		Faraday's Law of Electromagnetic Induction:
	
	$\\displaystyle \\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}$
	
	where $\\frac{\\partial \\mathbf{B}}{\\partial t}$ is the time derivative of the magnetic field.
	
		Ampere's Law with Maxwell's Correction:
	
	$\\displaystyle \\nabla \\times \\mathbf{B} = \\mu_0 \\left(\\mathbf{J} + \\epsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}\\right)$
	
	where $\\mu_0$ is the magnetic constant (also known as the vacuum permeability) and $\\mathbf{J}$ is the current density.
	
	These equations are fundamental to the understanding of electromagnetic phenomena, including the behavior of light, the functioning of electric motors and generators, and the propagation of radio waves.`;

	const [formState, setFormState] = useState<IConceptForm>({});

	const [rootSource, setRootSource] = useState<string>("");
	const [graphNodes, setNodes] = useState<GraphNode[]>([]);
	const [graphLinks, setLinks] = useState<LinkObject[]>([]);
	const graphRef = useRef<ForceGraphMethods>({} as ForceGraphMethods);

	const [activeNode, setActiveNode] = useState<GraphNode>();

	const [contextMenuPos, setContextMenuPos] = useState<number[]>([]);
	const [contextMenuVisibility, setContextMenuVisibility] = useState<boolean>(false);

	const [strictMode, setStrictMode] = useState<boolean>(false);

	const [description, setDescription] = useState<string>("");
	const [descriptionType, setDescriptionType] = useState<string>("");

	useEffect(() => {
		if (Connection.state == HubConnectionState.Disconnected) {
			Connection.start()
				.then(() => {
					if (Connection.connectionId != null) {
						setPayload(pl => ({...pl, ConnectionId: Connection.connectionId as string}));
						attachMainListener();
						attachDescriptionListener();
					}
				})
				.catch(err => console.error(err));
		}
		
		return () => {
			Connection.stop();
			detachMainListener();
			detachDescriptionListener();
		};
	}, []);

	useEffect(() => {
		const activeNode = graphNodes.find((g) => g.id == rootSource);
		console.log(activeNode);
		setTimeout(() => {
			graphRef.current.centerAt(activeNode?.x, activeNode?.y, 1500);
		}, 1750);

		console.log("PAYLOAD CHANGE DETECTED");
		console.log(payload);
		if (payload.Concepts != null && payload.Concepts[0] != null)
			invoke_getRelatedTopics();
	}, [payload]);

	function attachMainListener() {
		Connection.on("captureWS", (arg) => {
			const domain_lower = payload.Domain.toLowerCase().replace(" ", "");
			const nodeHash = cryptojs.MD5((arg as string).replace(" ", "").toLowerCase()).toString();
			const node: GraphNode = {
				id: nodeHash,
				name: arg
			};

			setRootSource(src => {
				const link: LinkObject = {
					source: src,
					target: nodeHash
				};
				setNodes(arr => {
					if (!arr.map(n => n.id).includes(node.id) && node.name.toLowerCase().replace(" ", "") != domain_lower) {
						return [...arr, node];
					}
					return [...arr];
				});
				setLinks(arr => [...arr, link]);
				return src;
			});
		});
	}

	function detachMainListener() {
		Connection.off("captureWS");
	}

	function attachDescriptionListener() {
		Connection.on("captureDescription", (arg) => {
			if (arg != null)
				setDescription(prev => prev + arg);
		});
	}

	function detachDescriptionListener() {
		Connection.off("captureDescription");
	}

	function invoke_getRelatedTopics() {
		const concept = payload.Concepts[0];
		const conceptHash = cryptojs.MD5(concept.replace(" ", "").toLowerCase()).toString();
		const rootNode: GraphNode = {
			id: conceptHash,
			name: concept
		};

		console.log(`Requesting for: ${concept}`);

		if (!graphNodes.map(n => n.id).includes(rootNode.id)) {
			setNodes(arr => [...arr, rootNode]);
		}

		if (rootSource != rootNode.id) {
			setRootSource(rootNode.id as string);
			console.log("ROOT NODE SET");
		}

		const filtered = graphLinks.filter(g => `${rootNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${rootNode.name} within the context of ${uptreeconcepts.join(" and ")} ${strictMode ? `strictly related to ${formState.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concepts: [subQuery],
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain
			};

			Connection.send("getRelatedTopics", transformedPayload)
				.catch(err => console.error(err));
		} else {
			Connection.send("getRelatedTopics", payload)
				.catch(err => console.error(err));
		}
	}

	function invoke_explainLikeImFive(selectedNode: GraphNode) {
		const concept = payload.Concepts[0];
		
		console.log(`Requesting for: ${concept}`);

		const filtered = graphLinks.filter(g => `${selectedNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${selectedNode.name} within the context of ${uptreeconcepts.join(" and ")} ${strictMode ? `strictly related to ${formState.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concepts: [subQuery],
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain
			};

			Connection.send("explainLikeImFive", transformedPayload)
				.catch(err => console.error(err));

		} else {
			Connection.send("explainLikeImFive", payload)
				.catch(err => console.error(err));
		}
	}

	function invoke_standardExplanation(selectedNode: GraphNode) {
		const concept = payload.Concepts[0];
		
		console.log(`Requesting for: ${concept}`);

		const filtered = graphLinks.filter(g => `${selectedNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${selectedNode.name} within the context of ${uptreeconcepts.join(" and ")} ${strictMode ? `strictly related to ${formState.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concepts: [subQuery],
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain
			};

			Connection.send("standardExplanation", transformedPayload)
				.catch(err => console.error(err));

		} else {
			Connection.send("standardExplanation", payload)
				.catch(err => console.error(err));
		}
	}

	function setConcept(event: KeyboardEvent) {
		setFormState(s => ({...s, concept: (event.target as HTMLInputElement).value}));
	}

	function setDomain(event: KeyboardEvent) {
		setFormState(s => ({...s, domain: (event.target as HTMLInputElement).value}));
	}

	function updatePayload() {
		setPayload(pl => ({...pl, Concepts: [formState.concept as string], Domain: formState.domain as string}));
	}

	function clear() {
		setNodes([]);
		setLinks([]);
		setRootSource("");
	}

	function __debug__showStates() {
		console.log(graphNodes);
		console.log(graphLinks);
		console.log(rootSource);
		console.log(payload);
	}

	function nodeClickHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		setPayload(prev => ({...prev, Concepts: [(node as GraphNode).name]}));
		setRootSource(node.id as string);
	}

	// Context menu handlers
	function contextMenuHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		
		setActiveNode(graphNodes.filter(n => n.id == node.id)[0]);
		setDescription("select an explanation option");

		const screenPos = graphRef.current.graph2ScreenCoords(node.x as number, node.y as number);
		setContextMenuPos([screenPos.x, screenPos.y]);
		setContextMenuVisibility(true);
	}

	function contextHandler_onPointerLeave() {
		setContextMenuVisibility(false);
	}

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

	console.log("Component Render");

	return (
		<div>
			{debug && <button tabIndex={-1} className="bg-slate-300" onClick={__debug__showStates}>Show States</button>}
			<ContextMenu eli5={eli5ExplanationHandler} standard={standardExplanationhandler} onPointerLeave={contextHandler_onPointerLeave} visibility={contextMenuVisibility} x={contextMenuPos[0]} y={contextMenuPos[1]} />
			<QueryBar conceptHandler={setConcept} domainHandler={setDomain} payloadUpdateHandler={updatePayload} clearHandler={clear} />
			<PanelGroup direction="horizontal">
				<Panel order={1} maxSize={70}>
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
					linkDirectionalArrowRelPos={1} 
					linkDirectionalArrowLength={3}
					nodeVal={1.5}
					onNodeClick={nodeClickHandler}
					onNodeRightClick={contextMenuHandler}
					enableZoomInteraction={true}
					backgroundColor="#f4f4f4"
					height={window.innerHeight - 160}
					onBackgroundClick={() => setContextMenuVisibility(false)}
					/>
				</Panel>
				<PanelResizeHandle tagName={"div"}><div className="w-1 bg-slate-100 hover:bg-slate-300 active:bg-slate-400 h-full"></div></PanelResizeHandle>
				<Panel defaultSize={32} order={2} maxSize={100}>
					<div className="bg-slate-200 w-auto h-[50rem] px-12 py-6 text-left overflow-y-scroll">
						<div className="flex items-start gap-1 mb-5">
							<div className="text-2xl">{activeNode?.name}</div>
							<div className="italic text-xs text-blue-800">({descriptionType})</div>
						</div>
						<Latex>{description}</Latex>
					</div>
				</Panel>
			</PanelGroup>
		</div>
	);
}

function canvasCustomizer(node: NodeObject, ctx: CanvasRenderingContext2D, scale: number) {
	ctx.imageSmoothingQuality = "high";
	// Text
	ctx.font = `${8/(Math.sqrt(scale))}px Sans-Serif`;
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