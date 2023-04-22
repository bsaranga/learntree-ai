import { ChangeEvent, useEffect, useRef, useState } from "react";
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

import LabelledCheckbox from "./components/base_components/LabelledCheckbox";

import { SimulationNodeDatum, forceLink, forceManyBody } from "d3";
import classify from "./utilities/classify";
import canvasCustomizer from "./utilities/canvasCustomizer";
import { capitalizeFirstLetter } from "./utilities/capitalize";
import DescriptionPanel from "./components/DescriptionPanel";

import { connected, connecting, reconnecting, disconnecting, disconnected } from "./store/slices/connectionSlice";

import configuration from "./assets/config.json";
import { useAppDispatch, useAppSelector } from "./store/hooks";

const debug = configuration.debug_mode;

interface AppProps {
	height: number
}
		
export default function App(props: AppProps) {
	
	const signalRConnectionState = useAppSelector(s => s.hubConnectionState.connection);
	const signalRDispatch = useAppDispatch();

	console.log(signalRConnectionState);

	const [payload, setPayload] = useState<IChatRequestModel>({
		ConnectionId: "",
		Concept: "",
		Domain: "",
		IncludeEquations: false
	});

	const [formState, setFormState] = useState<IConceptForm>({
		concept: "",
		domain: ""
	});

	const [rootSource, setRootSource] = useState<string>("");
	const [graphNodes, setNodes] = useState<GraphNode[]>([]);
	const [graphLinks, setLinks] = useState<LinkObject[]>([]);
	const [linkCounter, setLinkCounter] = useState<number>(0);

	const graphRef = useRef<ForceGraphMethods>({} as ForceGraphMethods);
	const [canvasWidth, setCanvasWidth] = useState<number>(0.70 * window.innerWidth);

	const [activeNode, setActiveNode] = useState<GraphNode>();

	const [contextMenuPos, setContextMenuPos] = useState<number[]>([]);
	const [contextMenuVisibility, setContextMenuVisibility] = useState<boolean>(false);

	const [strictMode, setStrictMode] = useState<boolean>(false);
	const [descriptionDirective, setDescriptionDirective] = useState<string>("");

	const [descriptionType, setDescriptionType] = useState<string>("");
	const [includeEqn, setIncludeEqn] = useState<boolean>(false);

	const [connectionState, setConnectionState] = useState<HubConnectionState>(HubConnectionState.Connecting);

	useEffect(() => {
		console.log(`Current Connection State: ${connectionState}`);
		
		if (connectionState == HubConnectionState.Disconnected) {
			console.log("LOST CONNECTION. RECONNECTING...");
			signalRDispatch(disconnected());
			connectToSignalRHub();
		}
	}, [connectionState]);

	useEffect(() => {
		if (includeEqn) console.log("Equations set");
		else console.log("Equations not set");
	}, [includeEqn]);

	useEffect(() => {

		if (Connection.state == HubConnectionState.Disconnected) {
			connectToSignalRHub();
		}
		
		return () => {
			signalRDispatch(disconnecting());
			Connection.stop();
			detachMainListener();
		};
	}, []);

	function connectToSignalRHub() {
		signalRDispatch(connecting());
		Connection.start()
			.then(() => {
				disconnectionListener();
				reconnectingListener();
				reconnectionListener();
				setConnectionState(HubConnectionState.Connected);
				if (Connection.connectionId != null) {
					signalRDispatch(connected());
					setPayload(pl => ({...pl, ConnectionId: Connection.connectionId as string}));
					attachMainListener();
				}
			})
			.catch(err => {
				console.error(err);
				signalRDispatch(disconnected());
			});
	}

	function reconnectingListener() {
		Connection.onreconnecting(err => {
			console.error(err);
			setConnectionState(HubConnectionState.Reconnecting);
			signalRDispatch(reconnecting());
		});
	}

	function reconnectionListener() {
		Connection.onreconnected(connId => {
			setPayload(pl => ({...pl, ConnectionId: connId as string}));
			setConnectionState(HubConnectionState.Connected);
			signalRDispatch(connected());
		});
	}

	function disconnectionListener() {
		Connection.onclose(err => {
			console.error(err);
			signalRDispatch(disconnected());
			setConnectionState(HubConnectionState.Disconnected);
			detachMainListener();
		});
	}

	useEffect(() => {

		if (payload.Concept != "")
			invoke_getRelatedTopics();

	}, [payload]);

	function attachMainListener() {
		Connection.on("captureWS", (arg) => {
			
			arg = capitalizeFirstLetter(arg);

			const domain_lower = payload.Domain.toLowerCase().replace(" ", "");
			const nodeHash = cryptojs.MD5((arg as string).replace(" ", "").toLowerCase()).toString();
			const node: GraphNode = {
				id: nodeHash,
				name: arg,
				connections: 0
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

				setLinks(arr => {
					const srcIds = arr.map(l => (l.source as NodeObject).id) as string[];
					const tgtIds = arr.map(l => (l.target as NodeObject).id) as string[];
					const duplicateConnection = srcIds.includes(rootSource) && tgtIds.includes(link.target as string);
					const selfConnection = link.source == link.target;
					if (selfConnection) "FOUND SELF CONNECTION";
					if (!duplicateConnection && !selfConnection) {
						setLinkCounter(val => val + 1);
						return [...arr, link];
					}
					return [...arr];
				});
				return src;
			});

			if (graphRef.current != null) {

				graphRef.current.d3Force("link", forceLink().distance((link, i, links) => {
					return ((link.target as (SimulationNodeDatum & GraphNode)).name as string).length * 2.5 + (5*(i/links.length) + 25);
				}));

				graphRef.current.d3Force("charge", forceManyBody().strength(-50).distanceMin(0.01));
			}
		});
	}

	useEffect(() => {
		const node = graphNodes.filter(n => n.id == rootSource)[0];
		if (node != null) (node.connections as number) += 0.25;
	}, [linkCounter]);

	function detachMainListener() {
		Connection.off("captureWS");
	}

	function invoke_getRelatedTopics() {
		const concept = payload.Concept;
		const conceptHash = cryptojs.MD5(concept.replace(" ", "").toLowerCase()).toString();
		
		const rootNode: GraphNode = {
			id: conceptHash,
			name: concept,
			connections: 0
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
				Concept: subQuery,
				ConnectionId: payload.ConnectionId,
				Domain: payload.Domain,
				IncludeEquations: false
			};

			Connection.send("getRelatedTopics", transformedPayload)
				.catch(err => console.error(err));
		} else {
			Connection.send("getRelatedTopics", payload)
				.catch(err => console.error(err));
		}
	}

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

	function setConcept(event: ChangeEvent<HTMLInputElement>) {
		setFormState(s => ({...s, concept: (event.target as HTMLInputElement).value}));
	}

	function setDomain(event: ChangeEvent<HTMLInputElement>) {
		setFormState(s => ({...s, domain: (event.target as HTMLInputElement).value}));
	}

	function updatePayload() {
		setPayload(pl => ({...pl, Concept: formState.concept as string, Domain: formState.domain as string}));

		classify(formState.concept as string, formState.domain as string, setIncludeEqn);
	}

	function clear() {
		setNodes([]);
		setLinks([]);
		setRootSource("");
		setActiveNode(undefined);
		setFormState({concept: "", domain: ""});
		setDescriptionType("");
	}

	function __debug__showStates() {
		console.log(graphNodes);
		console.log(graphLinks);
		console.log(rootSource);
		console.log(payload);
	}

	function nodeClickHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		setPayload(prev => ({...prev, Concept: (node as GraphNode).name}));
		setRootSource(node.id as string);
	}

	// Context menu handlers
	function contextMenuHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		
		setActiveNode(graphNodes.filter(n => n.id == node.id)[0]);
		setDescriptionDirective("select an explanation option");

		const screenPos = graphRef.current.graph2ScreenCoords(node.x as number, node.y as number);
		setContextMenuPos([screenPos.x, screenPos.y]);
		setContextMenuVisibility(true);
	}

	function contextHandler_onPointerLeave() {
		setContextMenuVisibility(false);
	}

	function eli5ExplanationHandler() {
		
		if (activeNode != null) {
			setDescriptionDirective("");
			setDescriptionType("ELI5 Description");
			invoke_explainLikeImFive(activeNode);
		}
		setContextMenuVisibility(false);
	}

	function standardExplanationhandler() {
		if (activeNode != null) {
			setDescriptionDirective("");
			setDescriptionType("Standard Description");
			invoke_standardExplanation(activeNode);
		}
		setContextMenuVisibility(false);
	}

	return (
		<div id="app-area" style={{height: `${props.height}rem`}}>
			{debug && <button tabIndex={-1} className="bg-slate-300" onClick={__debug__showStates}>Show States</button>}
			<ContextMenu eli5={eli5ExplanationHandler} standard={standardExplanationhandler} onPointerLeave={contextHandler_onPointerLeave} visibility={contextMenuVisibility} x={contextMenuPos[0]} y={contextMenuPos[1]} />
			<QueryBar conceptVal={formState.concept as string} conceptHandler={setConcept} domainVal={formState.domain as string} domainHandler={setDomain} payloadUpdateHandler={updatePayload} clearHandler={clear} />
			<PanelGroup style={{height: `${props.height - 3}rem`}} direction="horizontal">
				<Panel order={1} maxSize={70} onResize={w => setCanvasWidth((w/100) * window.innerWidth)}>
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
					onNodeClick={nodeClickHandler}
					onNodeRightClick={contextMenuHandler}
					enableZoomInteraction={true}
					backgroundColor="#f4f4f4"
					width={canvasWidth}
					onBackgroundClick={() => setContextMenuVisibility(false)}
					/>
				</Panel>
				<PanelResizeHandle tagName={"div"}><div className="w-1 bg-slate-100 hover:bg-slate-300 active:bg-slate-400 h-full"></div></PanelResizeHandle>
				<Panel defaultSize={32} order={2} maxSize={100}>
					<DescriptionPanel height={props.height - 3} connection={Connection} connectionState={connectionState} activeNode={activeNode as GraphNode} descriptionType={descriptionType} descriptionDirective={descriptionDirective} />
				</Panel>
			</PanelGroup>
		</div>
	);
}