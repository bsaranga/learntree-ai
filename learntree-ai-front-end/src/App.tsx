import { KeyboardEvent, useEffect, useRef, useState } from "react";
import IChatRequestModel from "./models/requestModels/IChatRequestModel";
import Connection from "./services/signalRService";
import ForceGraph2D, { ForceGraphMethods, LinkObject, NodeObject } from "react-force-graph-2d";
import { HubConnectionState } from "@microsoft/signalr";
import GraphNode from "./models/graphModels/graphNode";
import cryptojs from "crypto-js";
import IConceptForm from "./models/forms/conceptForm";
		
export default function App() {
	const [payload, setPayload] = useState<IChatRequestModel>({
		ConnectionId: "",
		Concepts: [],
		Domain: ""
	});

	const [formState, setFormState] = useState<IConceptForm>({});

	const [rootSource, setRootSource] = useState<string>("");
	const [graphNodes, setNodes] = useState<GraphNode[]>([]);
	const [graphLinks, setLinks] = useState<LinkObject[]>([]);
	const graphRef = useRef<ForceGraphMethods>({} as ForceGraphMethods);

	useEffect(() => {
		if (Connection.state == HubConnectionState.Disconnected) {
			Connection.start()
				.then(() => {
					if (Connection.connectionId != null) {
						setPayload(pl => ({...pl, ConnectionId: Connection.connectionId as string}));
						attachMainListener();
					}
				})
				.catch(err => console.error(err));
		}
		
		return () => {
			Connection.stop();
			detachMainListener();
		};
	}, []);

	useEffect(() => {
		const activeNode = graphNodes.find((g) => g.id == rootSource);
		setTimeout(() => {
			graphRef.current.centerAt(activeNode?.x, activeNode?.y, 1500);
		}, 2500);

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
			const subQuery = `${rootNode.name} within the context of ${uptreeconcepts.join(" and ")}`;
			const transformedPayload : IChatRequestModel = {
				Concepts: [subQuery],
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain
			};
		}

		Connection.send("getRelatedTopics", payload)
			.catch(err => console.error(err));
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

	console.log("Component Render");

	return (
		<>
			<div className="flex flex-col max-w-min gap-2">
				<div className="flex gap-1">
					<input onKeyUp={setConcept} className="border-2 border-slate-500 rounded-sm focus:outline-none" type="text" name="concept" id="concept" placeholder="Type your concept here" />
					<input onKeyUp={setDomain} className="border-2 border-slate-500 rounded-sm focus:outline-none" type="text" name="concept" id="concept" placeholder="Type domain here" />
				</div>
				<div className="flex gap-1">
					<button className="bg-slate-300 px-2 py-1 rounded-sm" onClick={updatePayload}>Get Related Topics</button>
					<button className="bg-slate-300 px-2 py-1 rounded-sm" onClick={clear}>Clear</button>
					<button className="bg-slate-300 px-2 py-1 rounded-sm" onClick={__debug__showStates}>Show States</button>
				</div>
			</div>
			{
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
				enableZoomInteraction={true}
				/>
			}
		</>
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