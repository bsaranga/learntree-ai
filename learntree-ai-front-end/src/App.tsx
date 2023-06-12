import cryptojs from "crypto-js";
import configuration from "./assets/config.json";
import HubPoolContext from "./contexts/SignalRHubContext";
import ContextMenu from "./components/ContextMenu";
import GraphNode from "./models/graphModels/graphNode";
import { HubConnection, HubConnectionState } from "@microsoft/signalr";
import canvasCustomizer from "./utilities/canvasCustomizer";
import DescriptionPanel from "./components/DescriptionPanel";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { capitalizeFirstLetter } from "./utilities/capitalize";
import { memo, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SimulationNodeDatum, forceLink, forceManyBody } from "d3";
import IChatRequestModel from "./models/requestModels/IChatRequestModel";
import LabelledCheckbox from "./components/base_components/LabelledCheckbox";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import ForceGraph2D, { ForceGraphMethods, LinkObject, NodeObject } from "react-force-graph-2d";
import { setConnectionId, setQueryState } from "./store/slices/chatContextSlice";
import { connected, connecting, reconnecting, disconnecting, disconnected } from "./store/slices/connectionSlice";
import { clearParams, setStrictMode } from "./store/slices/mainParamSlice";
import { addDescription, addDescriptionType, removeDescription, removeKatex } from "./store/slices/descriptionSlice";
import { listener } from "./store/store";
import { IClassification, classifyAsync } from "./utilities/classifyAsync";
import { mathematicalDomains, softwareDomains } from "./utilities/domains";
import signals from "./utilities/webSocketSignals";
import IKeyValuePair from "./models/ui/IKeyValue";
import { useStore } from "react-redux";
import IMainParameters from "./store/interfaces/IMainParams";
import { attachActiveNode, setContextDisplay, setScreenPos } from "./store/slices/contextMenuSlice";
import { cloneDeep } from "lodash";
import { setRootNode } from "./store/slices/graphSlice";
import LTForceGraph from "./components/Graph";

const debug = configuration.debug_mode;
		
const App = memo(function App() {

	const Connection = useContext(HubPoolContext)?.connectionPool.find(c => c.name == "mainHubConnection")?.connection as HubConnection;
	const ltStore = useStore();
	const chatContext = useAppSelector(s => s.chatContext);
	const connectionState = useAppSelector(s => s.hubConnectionState.connection);

	const dispatch = useAppDispatch();

	const graphRef = useRef<ForceGraphMethods>({} as ForceGraphMethods);

	const [graphNodes, setNodes] = useState<GraphNode[]>([]);
	const [graphLinks, setLinks] = useState<LinkObject[]>([]);
	const [definitions, setDefinitions] = useState<IKeyValuePair[]>([]);
	const [activeNode, setActiveNode] = useState<GraphNode>();
	const [rootSource, setRootSource] = useState<string>("");
	const [linkCounter, setLinkCounter] = useState<number>(0);

	const [canvasWidth, setCanvasWidth] = useState<number>(0.70 * window.innerWidth);
	const [canvasHeight, setCanvasHeight] = useState<number>();

	const [contextMenuPos, setContextMenuPos] = useState<number[]>([]);
	const [contextMenuVisibility, setContextMenuVisibility] = useState<boolean>(false);

	const [tempEntities, setTempEntities] = useState<(string)[]>([]);

	useLayoutEffect(() => {
		const header = document.getElementById("header-area")?.clientHeight as number;
		const queryBar = document.getElementById("queryBar")?.clientHeight as number;
		const ch = window.innerHeight - header - queryBar;
		setCanvasHeight(ch);
	}, [window.innerHeight]);

	useEffect(() => {
		if (connectionState == HubConnectionState.Disconnected) {
			connectToSignalRHub();
		}
	}, [connectionState]);

	console.log("Rendered...");

	useEffect(() => {

		const unsubscribe = listener.startListening({
			actionCreator: clearParams,
			effect: async () => clearData(),
		});
		
		return () => {
			unsubscribe({
				cancelActive: true
			});
			dispatch(disconnecting());
			Connection.stop();
			detachMainListener();
		};
	}, []);

	function connectToSignalRHub() {
		dispatch(connecting());
		Connection.start()
			.then(() => {
				disconnectionListener();
				reconnectingListener();
				reconnectionListener();
				if (Connection.connectionId != null) {
					dispatch(connected());
					dispatch(setConnectionId(Connection.connectionId));
					attachMainListener();
					attachDefinitionsListener();
				}
			})
			.catch(err => {
				console.error(err == undefined ? "Connection Error" : err);
				dispatch(disconnected());
				detachMainListener();
				detachDefinitionsListener();
			});
	}

	function reconnectingListener() {
		Connection.onreconnecting(err => {
			console.error(err == undefined ? "Connection Error" : err);
			dispatch(reconnecting());
		});
	}

	function reconnectionListener() {
		Connection.onreconnected(connId => {
			dispatch(setConnectionId(connId as string));
			dispatch(connected());
		});
	}

	function disconnectionListener() {
		Connection.onclose(err => {
			console.error(err == undefined ? "Connection Error" : err);
			dispatch(disconnected());
			detachMainListener();
			detachDefinitionsListener();
		});
	}

	useEffect(() => {

		if (chatContext.Concept != "" && connectionState == HubConnectionState.Connected) {
			invoke_getRelatedTopics();
		}

	}, [chatContext.Concept, chatContext.Domain]);

	function attachMainListener() {
		Connection.on("captureWS", (arg) => {
			if (arg != signals.complete) {
				const domain_lower = chatContext.Domain.toLowerCase().replace(" ", "");
				const concept_lower = chatContext.Concept.toLowerCase().replace(" ", "");
				const exclusion_list = [domain_lower, concept_lower];

				if (!exclusion_list.includes(arg)) {
					arg = capitalizeFirstLetter(arg);

					const nodeHash = cryptojs.MD5((arg as string).replace(" ", "").toLowerCase().toString()).toString();
					const node: GraphNode = {
						id: nodeHash,
						name: arg,
						connections: 0,
						incoming: 0,
						outgoing: 0,
					};

					setRootSource(src => {

						const link: LinkObject = {
							source: src,
							target: nodeHash
						};

						setNodes(arr => {
							if (!arr.map(n => n.id).includes(node.id)) {
								//setTempEntities(arr => [...arr, node.name]);
								return [...arr, node];
							}
							return [...arr];
						});

						setLinks(arr => {
					
							const linkProjection = arr.map(e => {
								return {
									src: (e.source as NodeObject).id, tgt: (e.target as NodeObject).id
								};
							});

							const duplicateConnection = linkProjection.includes({src: rootSource, tgt: link.target as string});
							const selfConnection = link.source == link.target;
							const reverseConnection = linkProjection.filter(l => l.src == link.target as string && l.tgt == link.source as string).length > 0;

							if (!duplicateConnection && !selfConnection && !reverseConnection) {
								setLinkCounter(val => val + 1);

								setNodes(nodes => {
									const sourceNode = nodes.filter(n => n.id == link.source)[0];
									const targetNode = nodes.filter(n => n.id == link.target)[0];
							
									(sourceNode.outgoing as number) += 1;
									(targetNode.incoming as number) += 1;
							
									return nodes;
								});

								return [...arr, link];
							}
							return arr;
						});

						if (graphRef.current != null) {
							
							graphRef.current.d3Force("link", forceLink().distance((link) => {
							
								return ((link.target as (SimulationNodeDatum & GraphNode)).name as string).length * 2.5 + ((link.source as GraphNode).radius as number);
							}));
	
							graphRef.current.d3Force("charge", forceManyBody().strength(-50).distanceMin(1));
						}
				
						return src;
					});
				}
			} else {
				//setTempEntities(arr => [...arr, "_"]);
			}
		});
	}

	useEffect(() => {
		if (tempEntities.length > 1) {
			const entities = tempEntities.slice(0, tempEntities.length - 1);
			const selectedTopic = (graphNodes.filter(n => n.id == rootSource)[0] as GraphNode).name;
			const query = `define the entities in the entities list within the context of ${selectedTopic} in 10 words, and output it in the following JSON schema: {"entityName": "definition"}. Entities: [${entities.join(", ")}]`;

			fetch(`${configuration.server_base_url}/api/query/definitions?query=${query}`, {
				headers: new Headers({
					"ConnectionId": (Connection.connectionId as string),
				})
			}).then(res => {
				res.text().then(r => console.log(r));
				setTempEntities([]);
			}).catch(err => console.error(err));
		}
	}, [tempEntities[tempEntities.length - 1] === "_"]);

	useEffect(() => {
		const node = graphNodes.filter(n => n.id == rootSource)[0];
		if (node != null) (node.connections as number) += 0.25;
	}, [linkCounter]);

	function detachMainListener() {
		Connection.off("captureWS");
	}

	function invoke_getRelatedTopics() {
		const { mainParams }: {mainParams:IMainParameters} = (ltStore.getState() as any);
		const concept = chatContext.Concept;
		const conceptHash = cryptojs.MD5(concept.replace(" ", "").toLowerCase()).toString();
		
		const rootNode: GraphNode = {
			id: conceptHash,
			name: concept,
			connections: 0,
			incoming: 0,
			outgoing: 0,
		};

		console.log(`Requesting for: ${concept}`);

		if (!graphNodes.map(n => n.id).includes(rootNode.id)) {
			setNodes(arr => [...arr, rootNode]);
		}

		if (rootSource != rootNode.id) {
			setRootSource(rootNode.id as string);
		}

		const filtered = graphLinks.filter(g => `${rootNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${rootNode.name} within the context of ${uptreeconcepts.join(" and ")} ${mainParams.strictMode ? `strictly related to ${mainParams.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concept: subQuery,
				ConnectionId: chatContext.ConnectionId,
				Domain: chatContext.Domain
			};

			Connection.send("getRelatedTopics", transformedPayload)
				.catch(err => console.error(err == undefined ? "Connection Error" : err));
		} else {
			Connection.send("getRelatedTopics", chatContext)
				.catch(err => console.error(err == undefined ? "Connection Error" : err));
		}
	}

	function invoke_explainLikeImFive(selectedNode: GraphNode) {
		const { mainParams }: {mainParams:IMainParameters} = (ltStore.getState() as any);

		const concept = chatContext.Concept;
		
		console.log(`Requesting for: ${concept}`);

		const filtered = graphLinks.filter(g => `${selectedNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${selectedNode.name} within the context of ${uptreeconcepts.join(" and ")} ${mainParams.strictMode ? `strictly related to ${mainParams.concept}` : ""}`;
			
			console.log(subQuery);
			
			const transformedPayload : IChatRequestModel = {
				Concept: subQuery,
				ConnectionId: chatContext.ConnectionId,
				Domain: chatContext.Domain,
			};

			Connection.send("explainLikeImFive", transformedPayload)
				.catch(err => console.error(err == undefined ? "Connection Error" : err));

		} else {
			Connection.send("explainLikeImFive", chatContext)
				.catch(err => console.error(err == undefined ? "Connection Error" : err));
		}
	}

	function invoke_standardExplanation(selectedNode: GraphNode) {
		const { mainParams }: {mainParams:IMainParameters} = (ltStore.getState() as any);
		
		const classification: IClassification = {
			showCode: false,
			showEquations: false,
		};

		const filtered = graphLinks.filter(g => `${selectedNode.id}` == `${(g.target as NodeObject).id}`);
		const uptreeconcepts = filtered.map(f => f.source).map((f) => (f as GraphNode).name);

		if (uptreeconcepts.length > 0) {
			const subQuery = `${selectedNode.name} within the context of ${uptreeconcepts.join(" and ")} ${mainParams.strictMode ? `strictly related to ${mainParams.concept}` : ""}`;
			
			console.log(subQuery);

			classifyAsync(subQuery + ` related to ${chatContext.Domain}`).then(res => {
				console.log(res);

				if(res.some(t => mathematicalDomains.has(t.toLowerCase().replace(" ", "")))) {
					classification.showEquations = true;
				}

				if(res.some(t => softwareDomains.has(t.toLowerCase().replace(" ", "")))) {
					classification.showCode = true;
				}

				const transformedPayload : IChatRequestModel = {
					Concept: subQuery,
					ConnectionId: chatContext.ConnectionId,
					Domain: chatContext.Domain,
					IncludeEquations: classification.showEquations,
					IncludeCode: classification.showCode,
				};
	
				Connection.send("standardExplanation", transformedPayload)
					.catch(err => console.error(err == undefined ? "Connection Error" : err));
			});

		} else {

			classifyAsync(`${chatContext.Concept} in the context of ${chatContext.Domain}`).then(res => {
				
				if(res.some(t => mathematicalDomains.has(t.toLowerCase().replace(" ", "")))) {
					classification.showEquations = true;
				}

				if(res.some(t => softwareDomains.has(t.toLowerCase().replace(" ", "")))) {
					classification.showCode = true;
				}

				const transformedPayload : IChatRequestModel = {
					Concept: selectedNode.name,
					ConnectionId: chatContext.ConnectionId,
					Domain: chatContext.Domain,
					IncludeEquations: classification.showEquations,
					IncludeCode: classification.showCode,
				};

				Connection.send("standardExplanation", transformedPayload)
					.catch(err => console.error(err == undefined ? "Connection Error" : err));
			});
		}
	}

	function clearData() {
		console.log("Clearing data...");
		setNodes([]);
		setLinks([]);
		setRootSource("");
		setActiveNode(undefined);
		setDefinitions([]);
	}

	function __debug__showStates() {
		console.log(graphNodes);
		console.log(graphLinks);
		console.log(rootSource);
		console.log(chatContext);
	}

	function nodeClickHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		setTempEntities([]);
		setRootSource(node.id as string);
		dispatch(setRootNode(node.id as string)); // new external state, continue this process
		dispatch(setQueryState({
			Concept: (node as GraphNode).name,
			Domain: chatContext.Domain
		}));
	}

	// Context menu handlers
	function contextMenuHandler(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		setActiveNode(graphNodes.filter(n => n.id == node.id)[0]);
		dispatch(removeDescription());
		dispatch(removeKatex());
		dispatch(addDescription("Select an explanation option"));

		const screenPos = graphRef.current.graph2ScreenCoords(node.x as number, node.y as number);
		setContextMenuPos([screenPos.x, screenPos.y]);
		setContextMenuVisibility(true);
	}

	function contextHandler_onPointerLeave() {
		setContextMenuVisibility(false);
	}

	function eli5ExplanationHandler() {
		
		if (activeNode != null) {
			dispatch(addDescriptionType("ELI5"));
			dispatch(removeDescription());
			dispatch(removeKatex());
			if (connectionState == HubConnectionState.Connected)
				invoke_explainLikeImFive(activeNode);
		}
		setContextMenuVisibility(false);
	}

	function standardExplanationhandler() {
		if (activeNode != null) {
			dispatch(addDescriptionType("Standard"));
			dispatch(removeDescription());
			dispatch(removeKatex());
			if (connectionState == HubConnectionState.Connected)
				invoke_standardExplanation(activeNode);
		}
		setContextMenuVisibility(false);
	}

	function attachDefinitionsListener() {
		Connection.on("definitionsListener", (arg) => {
			console.log(arg);
			if (arg != null && arg != signals.complete) {
				const keyValPair = (arg as string).split("::");
				const definition: IKeyValuePair = {
					key: keyValPair[0],
					value: keyValPair[1],
					timestamp: Date.now()
				};
				setDefinitions(state => [definition, ...state]);
			}
		});
	}

	function detachDefinitionsListener() {
		Connection.off("definitionsListener");
	}

	// TODO: Improve this
	function disconnectable(aNode: GraphNode) {
		if (aNode != null) {
			const filteredLinks = graphLinks.filter(l => (l.source as GraphNode).id != aNode.id);
			if (filteredLinks.length > 0) return false;
		}
		return true;
	}

	function disconnectNodeHandler() {
		if (activeNode != null) {
			const filteredLinks = graphLinks.filter(l => (l.source as GraphNode).id != activeNode.id);
			setLinks(filteredLinks);
		}
		setContextMenuVisibility(false);
	}

	function setPanelHorizontalWidth(initialWidth: number) {
		if (connectionState == HubConnectionState.Connected) {
			setCanvasWidth((initialWidth/100) * window.innerWidth);
		}
	}

	function contextShow(node: NodeObject, event: MouseEvent) {
		event.preventDefault();
		const activeNode = cloneDeep(graphNodes.filter(n => n.id == node.id)[0]);
		const screenPos = graphRef.current.graph2ScreenCoords(node.x as number, node.y as number);
		dispatch(attachActiveNode(activeNode));
		dispatch(setContextDisplay(true));
		dispatch(setScreenPos([screenPos.x, screenPos.y]));
	}

	function contextHide() {
		dispatch(setContextDisplay(false));
	}

	return (
		<div>
			{debug && <button tabIndex={-1} className="bg-slate-300" onClick={__debug__showStates}>Show States</button>}
			{
				contextMenuVisibility &&
				<ContextMenu
					activeNode={activeNode as GraphNode} 
					eli5={eli5ExplanationHandler} 
					standard={standardExplanationhandler} 
					onPointerLeave={contextHandler_onPointerLeave} 
					visibility={contextMenuVisibility} 
					x={contextMenuPos[0]}
					y={contextMenuPos[1]}
					disconnectable={disconnectable}
					disconnect={disconnectNodeHandler} />
			}
			<PanelGroup direction="horizontal">
				<Panel order={1} maxSize={70} onResize={setPanelHorizontalWidth}>
					<div className="absolute z-10 bottom-8 left-6">
						<LabelledCheckbox label="Strict" tooltip="Strict mode stays relevant to the initial topic" onCheck={(e) => dispatch(setStrictMode(e.target.checked as boolean))}/>
					</div>
					<div style={{height: `${(canvasHeight as number) - 76}px`}} className="absolute z-10 top-36 left-6 overflow-y-scroll">
						{
							definitions.map((definition, index) => (
								<div className="bg-white py-2 px-4 w-fit mb-4 rounded-md shadow-md" key={index}>
									<p className="text-sm font-semibold" key={index + 1}>{definition.key}</p>
									<p className="text-sm" key={index + 2}>{definition.value}</p>
								</div>
							))
						}
					</div>
					{
						canvasHeight != null &&
						<LTForceGraph 
							nodes={graphNodes} 
							links={graphLinks} 
							ref={graphRef} 
							canvasWidth={canvasWidth} 
							canvasHeight={canvasHeight}
							onClick={nodeClickHandler}
							onRightClick={contextShow}
							onBackgroundClick={contextHide}
						/>
						/*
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
						nodeVal={5}
						onNodeClick={nodeClickHandler}
						onNodeRightClick={contextShow}
						enableZoomInteraction={true}
						backgroundColor="#f4f4f4"
						autoPauseRedraw={true}
						width={canvasWidth}
						height={canvasHeight}
						onBackgroundClick={contextHide}
						/>
						*/
					}
				</Panel>
				<PanelResizeHandle tagName={"div"}><div className="w-1 bg-slate-100 hover:bg-slate-300 active:bg-slate-400 h-full"></div></PanelResizeHandle>
				<Panel style={{height: canvasHeight}} defaultSize={25} order={2} maxSize={35}>
					<DescriptionPanel connection={Connection} connectionState={connectionState} activeNode={activeNode as GraphNode} />
				</Panel>
			</PanelGroup>
		</div>
	);
});

export default App;