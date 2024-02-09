import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ForceGraph2D } from "react-force-graph";
import { GraphData, GraphShape, LinkAttributes, LinkShape, NodeAttributes, NodeShape } from "../../../types/GraphTypes";
import { stringArrayParser } from "../../../parsers/topicParser";
import useStore from "../../../stores/store";
import GraphSubject from "../../../events/GraphSubject";
// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { findAncestors, getGraphologyGraph, getLengthBetween, getMidPoint, isPointInBoundingBox, levenshteinDistance, normalize, randomPointOnCircle } from "../../../utilities";
import toast from "react-hot-toast";
import Toast from "../../../components/UtilComponents/Toast";
import './graphtooltip.css'

import { nodes as __nodes, links as __links } from '../../../assets/sample_datasets/atomic_structure_tp';
import { default as GraphType } from "graphology";
import SubContainer from "./SubContainer";
import useCanvasStore, { usePanStateSetter } from "../../../stores/canvasStore";
import { getLinkRelationship, getNodeDefinition } from "../Services/LLMCalls";
import { subscribe } from "../../../events/PubSub";
import { contextMenuActions, onContextMenuAction } from "../../../events/TypedEvents";
import { addNodeAttr as __addNodeAttr, addLinkAttr as __addLinkAttr, withContext } from "../Utils/GraphAttrStore";
import Buttton from "../../../components/UtilComponents/Button";
import { GetGraphData } from "../Services/ConceptMapService";

const useSample = false;

function hideGraphLabel() {
	const element = document.getElementsByClassName('graph-tooltip')[0];
	(element as HTMLDivElement).style.visibility = 'hidden';
}

export default function Graph({ conceptMapId }: { conceptMapId: string }) {
    const sha256 = new hashes.SHA256;
	const graphRef = useRef<any | null>(null);
	const internalCanvasOffset = useRef<{top: number, left: number}>({top: 0, left: 0});
	const internalCanvasOffsetPadding = 2;

	const activeNode = useRef<NodeShape | null>(null);
	const setActiveNode = (node: NodeShape) => { activeNode.current = node; };
	const clearActiveNode = () => { activeNode.current = null; };
	
	const activeLink = useRef<LinkShape | null>(null);
	const setActiveLink = (link: LinkShape | null) => activeLink.current = link;

	const activeLinkNodes = useRef<string[]>([]);
	const setActiveLinkNodes = (source: string, target: string) => activeLinkNodes.current = [source, target];
	const clearActiveLinkNodes = () => activeLinkNodes.current = [];
	
	// Used to track nodes going off the canvas boundary
	// value = 1 when node is off boundary, value = 0 within
	const [bboxOff, setBBoxOff] = useState<number>(0);

	// Canvas State
	const setPanState = usePanStateSetter();
	const setRelativePanCoord = useCanvasStore(state => state.setRelativePanCoord);

	// API State
	const setStreaming = useStore(state => state.setStreaming);

	// Context menu state
	const setCtxMenuPos = useStore(state => state.setContextMenuPos);
	const toggleCtxMenu = useStore(state => state.toggleCtxMenu);

	// Node def card state
	const setNodeCardVisibility = useStore(state => state.setNodeCardVisibility);
	const setNodeCardTitle = useStore(state => state.setNodeCardTitle);
	const setNodeCardDescription = useStore(state => state.setNodeCardDescription);
	const resetNodeCard = useStore(state => state.resetNodeCard);

	// Link relationship card state
	const toggleLinkCardVisibility = useStore(state => state.toggleLinkCardVisibility);
	const setLinkCardTitle = useStore(state => state.setLinkCardTitle);
	const setLinkCardDescription = useStore(state => state.setLinkCardDescription);
	const resetLinkCard = useStore(state => state.resetLinkCard);

	function clearDescriptionMode() {
		// Links
		resetLinkCard();
		setActiveLink(null);
		clearActiveLinkNodes();

		// Nodes
		resetNodeCard();
		clearActiveNode();
	}

	GraphSubject.subscribe(() =>
		getTopics(topic, field, { id: "root", name: topic, incoming: 0, outgoing: 0, sharedNode: false })
	);

	const topic = useStore((state) => state.topic);
	const field = useStore((state) => state.field);
	const setGraphBusyState = useStore(({setGraphBusyState}) => setGraphBusyState);

	const [graphVisible, setGraphVisible] = useState(false);
	const [graphShape, setGraphShape] = useState<GraphShape>({
		width: 0,
		height: 0,
	});

	const nodeCache = useRef<NodeShape[]>([]);
	const [nodes, setNodes] = useState<NodeShape[]>(useSample ? [...__nodes] : []);

	const linkCache = useRef<LinkShape[]>([]);
	const [links, setLinks] = useState<LinkShape[]>(useSample ? [...__links] : []);

	const graphBusy = useStore(({ graphBusy }) => graphBusy);
	const nodeLabelOpacity = useRef<number | null>(null);

	const nodeAttr = useRef<NodeAttributes[]>([]);
	const linkAttr = useRef<LinkAttributes[]>([]);

	const nodeAttrCache = useRef<NodeAttributes[]>([]);
	const linkAttrCache = useRef<LinkAttributes[]>([]);

	const addNodeAttr = withContext(__addNodeAttr, { nodeAttr: nodeAttr, cache: nodeAttrCache });
	const addLinkAttr = withContext(__addLinkAttr, { linkAttr: linkAttr, cache: linkAttrCache });

	function addNodeToCache(node: NodeShape) {
		nodeCache.current.push(node);
	}

	function addLinkToCache(link: LinkShape) {
		linkCache.current.push(link);
	}

	const setGraphologyGraph = useCallback(() => {
		if (nodes.length > 0 && links.length > 0) {
			graphologyGraph.current = getGraphologyGraph(nodes, links);
		}
	}, [nodes, links])

	// Set Graphology Graph On Init
	useEffect(() => {
		setGraphologyGraph();
	}, [nodes, links, setGraphologyGraph])

	// Canvas pan external event listeners
	useLayoutEffect(() => {
		console.log('use layout effect exec')
		const canvasElement = document.getElementsByTagName('canvas').item(0);
		const canvasBoundingClientRect = canvasElement?.getBoundingClientRect();
		internalCanvasOffset.current.top = canvasBoundingClientRect?.top ?? 0;
		internalCanvasOffset.current.left = canvasBoundingClientRect?.left ?? 0
		internalCanvasOffset.current.top += internalCanvasOffsetPadding;
		internalCanvasOffset.current.left += internalCanvasOffsetPadding;

		canvasElement?.addEventListener('pointerdown', pointerDownListener);
		function pointerDownListener(event: PointerEvent) {
			setPanState('panning', {x: event.x, y: event.y});
			
		}

		canvasElement?.addEventListener("pointerup", pointerUpListener);
		function pointerUpListener(event: PointerEvent) {
			setPanState('not-panning', {x: event.x, y: event.y});
		}

		canvasElement?.addEventListener('pointermove', pointerMoveListener);
		function pointerMoveListener(event: PointerEvent) {
			setRelativePanCoord(event.x, event.y);
		}

		return () => {
			canvasElement?.removeEventListener('pointerdown', pointerDownListener);
			canvasElement?.removeEventListener("pointerup", pointerUpListener);
			canvasElement?.removeEventListener("pointermove", pointerMoveListener);
		}
	});

	useEffect(() => {
		// Fetch GraphData
		if (nodes.length == 0 && links.length == 0) {
			GetGraphData(conceptMapId).then((data: {graphJson: string, timestamp: string}[]) => {
				const allNodes = data.reduce((acc, curr) => {
					const node = JSON.parse(curr.graphJson).nodes;
					return acc.concat(node);
				}, []);

				const allEdges = data.reduce((acc, curr) => {
					const edge = JSON.parse(curr.graphJson).edges;
					return acc.concat(edge);
				}, []);

				const allNodeAttrs = data.reduce((acc, curr) => {
					const nodeAttr = JSON.parse(curr.graphJson).nodeAttr;
					return acc.concat(nodeAttr);
				}, []);

				const allLinkAttrs = data.reduce((acc, curr) => {
					const linkAttr = JSON.parse(curr.graphJson).linkAttr;
					return acc.concat(linkAttr);
				}, []);

				console.log(allNodes)

				setNodes(allNodes);
				setLinks(allEdges);
				nodeAttr.current = allNodeAttrs;
				linkAttr.current = allLinkAttrs;
			})
		}

	}, [nodes, links])

	// ALL EVENT LISTENERS
	useEffect(() => {
		// Apply d3 Force
		if (graphRef.current != null) {
			(window as any).graphRef = graphRef.current;
			graphRef.current.d3Force('charge').strength(-150);
		}

		// Panel/Device Resize Handlers
		function panelResizeHandler(payload: Event) {
			if (!graphVisible) {
				setGraphVisible(true);
				setGraphShape({
					width: ((payload as CustomEvent).detail as GraphShape)
						.width,
					height: ((payload as CustomEvent).detail as GraphShape)
						.height,
				});
			} else
				setGraphShape({
					width: ((payload as CustomEvent).detail as GraphShape)
						.width,
					height: ((payload as CustomEvent).detail as GraphShape)
						.height,
				});
		}

		function deviceResizeHandler(payload: Event) {
			if (graphVisible) {
				setGraphShape({
					width: ((payload as CustomEvent).detail as GraphShape)
						.width,
					height: ((payload as CustomEvent).detail as GraphShape)
						.height,
				});
			}
		}

		// Custom event subscriptions
		const graphContainerResizeSub = subscribe("graphContainerResize", panelResizeHandler);
		const graphContainerDeviceResizeSub = subscribe("graphContainerDeviceResize", deviceResizeHandler);
		const descriptionClosedSub = subscribe("descriptionClosed", payload => {
			if (payload.detail == true)
				clearDescriptionMode();
				zoomBy(1000, 1.8);
		});

		const contextMenuSub = subscribe(onContextMenuAction, ({ detail }: { detail: contextMenuActions }) => {
			switch (detail) {
				case 'define':
					fetchNodeDefinition(activeNode.current!)
					break;
				case 'explain':
					console.log(`Explain ${activeNode.current?.name}`);
					break;
				case 'eli5':
					console.log(`Explain ${activeNode.current?.name} like I'm 5`);
					break;
				case 'delete':
					console.log(`Delete ${activeNode.current?.name}`);
					break;
				default:
					break;
			}

			clearActiveNode();
		});

		return () => {
			graphContainerResizeSub.unsubscribe();
			graphContainerDeviceResizeSub.unsubscribe();
			descriptionClosedSub.unsubscribe();
			contextMenuSub.unsubscribe();
		};
	});

	// Graph busy side effects (zoom & center)
	useEffect(() => {
		if (graphBusy == true && activeNode.current != null) {
			zoomToPos(activeNode.current?.x as number, activeNode.current?.y as number, 1500);
		} else zoomToPos(activeNode.current?.x as number, activeNode.current?.y as number, 1500);
	}, [graphBusy])

	// Zoom trigger
	useEffect(() => {
		if (bboxOff == 1 && activeNode.current != null) {
			console.log('ZOOM TRIGGER')
			zoomToPos(activeNode.current.x as number, activeNode.current.y  as number, 1000);
		}
	}, [bboxOff])

	function onActiveLink(node: NodeShape, callback: () => void) {
		if (activeLinkNodes.current.length == 2) {
			if (node.id != activeLinkNodes.current[0] && node.id != activeLinkNodes.current[1]) {
				callback();
			}
		}
	}

	function nodeCanvasCustomizer(
		node: NodeShape,
		ctx: CanvasRenderingContext2D,
		scale: number
	) {
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";

		// Circle
		const bgCircle = new Path2D();
		const circle = new Path2D();
		const averageConnectionSize = (node.outgoing + node.incoming) / 2;
		const radius = (5 + 16*Math.log10(averageConnectionSize + 1)) / Math.sqrt(scale);

		(node as NodeShape).radius = radius;

		// Ring (only for defined nodes)
		const isDefined = nodeAttr.current.findIndex(n => n.id == node.id) === -1 ? false : true;
		if (isDefined) {
			const radiusOffset = radius * 0.4;
			bgCircle.arc(node.x as number, node.y as number, radius + radiusOffset, 0, 2 * Math.PI);
			ctx.fillStyle = "#FFD3D4";
			if (node.sharedNode)
				ctx.fillStyle = "#F0C5FF";

			// Deactivated state
			onActiveLink(node, () => ctx.fillStyle = '#f0ece9');

			ctx.fill(bgCircle);
		}

		// Node
		circle.arc(
			node.x as number,
			node.y as number,
			radius,
			0,
			2 * Math.PI,
			false
		);

		ctx.fillStyle = "#E99886";
		if (node.sharedNode)
			ctx.fillStyle = "#DDA6FF";

		if (node.id == highlightedNode.current?.id) {
			ctx.fillStyle = "#F7B267";
		}

		// Deactivated state
		onActiveLink(node, () => ctx.fillStyle = '#f0ece9');

		ctx.fill(circle);

		// Text
		const textOpacity = 1 - 0.1 / Math.pow(scale, 6);
		nodeLabelOpacity.current = textOpacity; // cache it
		ctx.fillStyle = `rgba(0,0,0,${textOpacity})`;

		onActiveLink(node, () => ctx.fillStyle = `rgba(225,225,225,${textOpacity})`);

		const fontSize = 10;
		ctx.font = `500 ${fontSize / (1.2 * Math.sqrt(scale))}px Noto Sans`;
		ctx.textAlign = "center";
		ctx.textBaseline = node.outgoing == 0 ? "ideographic" : 'hanging';
		ctx.fillText(
			`${(node as NodeShape).name}`,
			node.x as number,
			(node.y as number) - 2
		);
	}

	// Data fetchers
	async function getTopics(
		topic: string,
		field: string,
		_activeNode: NodeShape | null,
		firstAncestor: string | null = null,
		topicHierarchy: string | null = null
	) {
		setGraphBusyState(true);
		console.log(`Current active node is: ${_activeNode?.name}`);

		if (nodes.length === 0) {
			_activeNode = addRootNode(topic);
		}

		const headers = new Headers();
		headers.set("Content-Type", "text/event-stream");

		let path: string = "/gpt/topics/stream";

		let bodyStr: string = JSON.stringify({
			input: {
				topic: topic,
				field: field,
			},
		});

		if (firstAncestor != null && topicHierarchy == null) {
			path = "/gpt/firstlevel-topics/stream";
			bodyStr = JSON.stringify({
				input: {
					topic: topic,
					firstAncestor: firstAncestor,
					field: field,
				},
			})
		}
		
		if (firstAncestor != null && topicHierarchy != null) {
			path = "/gpt/subsequent-topics/stream";
			bodyStr = JSON.stringify({
				input: {
					topic: topic,
					firstAncestor: firstAncestor,
					topicHierarchy: topicHierarchy,
					field: field,
				},
			})
		}

		const response = await fetch(path, {
			method: "POST",
			headers: headers,
			body: bodyStr,
		});

		const reader = response
			.body!.pipeThrough(new TextDecoderStream())
			.getReader();

		for await (const topic of stringArrayParser(reader)) {
			const insertionPoint = randomPointOnCircle(_activeNode!.x as number, _activeNode!.y as number, 50)
			const node: NodeShape = { 
				id: sha256.hex(topic.replace(' ', '')), 
				name: topic, 
				incoming: 0, 
				outgoing: 0, 
				sharedNode: false,
				x: insertionPoint[0],
				y: insertionPoint[1],
			};
            
			if (!nodes.map(node => node.id).includes(node.id)) {
				if (nodes.map(node => levenshteinDistance((node as any).name, topic)).every(lvD => lvD >= 4)) {
					addNodes(node);
					_activeNode!.outgoing += 1;
					addLink(node.id, _activeNode!.id);
				} else console.log(`%cLevenshtein skip on ${topic}`, "color: red;")
			} else {
				const existingNode = nodes.find(n => n.id === node.id);
				if (existingNode != null) {
					existingNode.incoming += 1;
					existingNode.sharedNode = true;
					addLink(existingNode.id, _activeNode!.id, true);
				}
			}
		}

		reader.releaseLock();
		console.log("Lock released...");
		setGraphBusyState(false);
		clearActiveNode();
	}

	async function fetchNodeDefinition(activeNode: NodeShape) {
		if (graphologyGraph.current != null) {
			resetNodeCard();
		
			const screenCoords = graphRef.current.graph2ScreenCoords(activeNode.x, activeNode.y)
			const position = randomPointOnCircle(screenCoords.x, screenCoords.y, 100);
			setCtxMenuPos(position[0], position[1]);

			zoomToFitWithParams(2000, [activeNode], 450, 1);

			setNodeCardTitle(activeNode.name);
			setNodeCardVisibility(true);
			
			const relatedTopics = graphologyGraph.current.reduceInNeighbors(activeNode.id, (acc, _, attr) => {
				acc.push(attr.name);
				return acc;
			}, [] as string[]);

			const parentTopic = relatedTopics[0];
			const relatedTopicString = relatedTopics.length > 1 ? relatedTopics.join(', ') : null;

			console.log(`parent_topic: ${parentTopic}\nrelated_topics: ${relatedTopicString}`);

			setStreaming(true);
			const description = await getNodeDefinition(field, activeNode.name, parentTopic, relatedTopicString, setNodeCardDescription);
			setStreaming(false);
			
			addNodeAttr({
				id: activeNode.id,
				definition: description
			});
		}
	}

	// Graph ops
	function addRootNode(name: string): NodeShape {
		const rootNode: NodeShape = { id: "root", name: name, incoming: 0, outgoing: 0, sharedNode: false };
		setNodes((n) => [...n, rootNode]);
		addNodeToCache(rootNode);
		return rootNode;
	}

	function addNodes(node: NodeShape) {
		setNodes((n) => [...n, node]);
		addNodeToCache(node);
	}

	function addLink(target: string, activeNodeId: string, crossLink: boolean = false) {
		setLinks((l) => [...l, { source: activeNodeId, target: target, crossLink: crossLink }]);
		addLinkToCache({ source: activeNodeId, target: target, crossLink: crossLink });
	}

	// ZOOM Functions
	function zoomToPos(x: number, y: number, duration: number) {
		if (graphRef.current != null) {
			graphRef.current.centerAt(x, y, duration);
			graphRef.current.zoom(2, duration);
		}
	}

	function zoomToPosBy(x: number, y: number, duration: number, scale: number) {
		if (graphRef.current != null) {
			const graphCoords = graphRef.current.screen2GraphCoords(x, y);
			graphRef.current.centerAt(graphCoords.x, graphCoords.y, duration);
			graphRef.current.zoom(scale, duration);
		}
	}

	function zoomBy(duration: number, scale: number) {
		if (graphRef.current != null) {
			graphRef.current.zoom(scale, duration);
		}
	}

	function zoomToFitWithParams(duration: number, focusedNodes:NodeShape[], padding: number, paddingFactor: number) {
		if (graphRef.current != null) {
			graphRef.current.zoomToFit(duration, paddingFactor * padding, (n: NodeShape) => focusedNodes.map(_ => _.id).includes(n.id));
		}
	}

	// Handlers
	function nodeClickHandler(node: NodeShape) {
		clearDescriptionMode();

		activeNode.current = node;
		const ancestors: string[] = Object.keys(findAncestors(links, node.id)).map(anc => nodes.find(n => n.id === anc)?.name) as string[];

		const params: {firstAncestor: string|null, topicHierarchy: string | null} = {
			firstAncestor: ancestors[0],
			topicHierarchy: ancestors.length > 1 ? `{ ${ancestors.slice(1).join(', ')} }` : null
		}
		
		getTopics(node.name as string, field, node, params.firstAncestor, params.topicHierarchy);
	}

	function nodeRightClickHandle(node: NodeShape, event: MouseEvent) {
		clearDescriptionMode();

		if (node.id !== 'root') {
			setActiveNode(node);
			hideGraphLabel();
			toggleCtxMenu();
			setCtxMenuPos(event.clientX - internalCanvasOffset.current.left, event.clientY - internalCanvasOffset.current.top);
		}
	}

	function nodeHoverHandler(currentNode: NodeShape | null, previousNode: NodeShape | null) {
		
		if (highlightedNode.current != null) 
			highlightedNode.current = null;

		if (currentNode != null) {
			highlightedNode.current = currentNode;
		} else if (previousNode != null) {
			highlightedNode.current = null;
		} else {
			highlightedNode.current = null;
		}
	}

	function linkHoverHandler(currentLink: LinkShape | null, previousLink: LinkShape | null) {
		if (highlightedLink.current != null) highlightedLink.current = null;

		if (currentLink != null) {
			highlightedLink.current = currentLink;
		} else if (previousLink != null) {
			highlightedLink.current = null;
		} else highlightedLink.current = null;
	}

	async function linkClickHandler(link: LinkShape) {
		clearDescriptionMode();
		
		const midPoint = getMidPoint({ x: link.source.x, y: link.source.y }, { x: link.target.x, y: link.target.y });
		const screenCoords = graphRef.current.graph2ScreenCoords(midPoint.x, midPoint.y)
		const position = randomPointOnCircle(screenCoords.x, screenCoords.y, 100);
		setCtxMenuPos(position[0], position[1]);

		//zoomToPos(linkMidPoint.x, linkMidPoint.y, 1500);
		const bbox = graphRef.current.getGraphBbox();
		const length = getLengthBetween({ x: link.source.x, y: link.source.y }, { x: link.target.x, y: link.target.y });
		const paddingFactor = normalize(length, getLengthBetween({ x: bbox.x[0], y: bbox.y[0] }, { x: bbox.x[1], y: bbox.y[1] })/2);
		//zoomToFit(1500, [link.source, link.target]);
		console.log(paddingFactor)
		zoomToFitWithParams(2000, [link.source, link.target], 400, (paddingFactor >= 0 && paddingFactor <= 0.5) ? 0.8 : 1);
		console.log(`Padding Factor: ${paddingFactor}\nFinal Padding: ${0.1 * paddingFactor * 200}`)

		setActiveLink(link);
		setActiveLinkNodes(link.source.id, link.target.id);

		const sourceNodeName = graphologyGraph.current?.getNodeAttribute(link.source.id, 'name');
		const targetNodeName = graphologyGraph.current?.getNodeAttribute(link.target.id, 'name');

		setLinkCardTitle(sourceNodeName, targetNodeName);
		toggleLinkCardVisibility();

		setStreaming(true);
		const description = await getLinkRelationship(field, sourceNodeName, targetNodeName, setLinkCardDescription);
		setStreaming(false);

		addLinkAttr({
			source: link.source.id,
			target: link.target.id,
			definition: description
		})
	}

	// Debug
	function viewState() {
		toast.custom(t => {
			return <Toast visible={t.visible} onClose={() => toast.dismiss(t.id)} type="info" text="Hello world..."/>
		})
		console.log(nodes.map(node => ({
			id: node.id,
			name: node.name,
			incoming: node.incoming,
			outgoing: node.outgoing,
			sharedNode: node.sharedNode,
			x: node.x,
			y: node.y,
		})));

		console.log(links.map(link => ({
			source: (link.source as any).id,
			target: (link.target as any).id,
			crossLink: link.crossLink,
		})))

		console.log('%c Graphology Graph below:', 'color: red')
		console.log(graphologyGraph.current?.nodes());
		console.log(nodeAttr.current);
		console.log(linkAttr.current)
	}

	const graphologyGraph = useRef<GraphType | null>(null);
	const highlightedLink = useRef<LinkShape | null>(null);
	const highlightedNode = useRef<NodeShape | null>(null);
	//const highlightedPath = useRef<PathObject | null>(null);

	function getLinkColor(link: LinkShape) {
		let defaultColor = '#C2D3EF';

		/* if (activeLink.current == null) {

			if (link.crossLink && link != highlightedLink.current)
				defaultColor = '#457B9D';

		} else defaultColor = "#f0ece9" */
			
		if (link == highlightedLink.current || (activeLink.current != null && link == activeLink.current)) {
			defaultColor = '#FA97A4';
		}

		return defaultColor;
	}

	function getLinkWidth(link: LinkShape) {
		if (link == highlightedLink.current || (activeLink.current != null && link == activeLink.current)) {
			return 4
		}
		if (linkAttr.current.findIndex(l => l.source === link.source.id && l.target === link.target.id) != -1) {
			return 2.5;
		}
		return 1;
	}

	function backgroundClickHandler(event: MouseEvent) {
		clearDescriptionMode();
		zoomToPosBy(event.x, event.y, 1000, 2.0);
	}

	function detectOffScreenActiveNode(): void {
		if (activeNode.current != null) {
			const ptScreenCoords = graphRef.current.graph2ScreenCoords(activeNode.current?.x, activeNode.current?.y);
			const withinBB = isPointInBoundingBox({
				x: ptScreenCoords.x,
				y: ptScreenCoords.y
			}, {
				x1: 0, y1: 0,
				x2: graphShape.width, y2: graphShape.height
			});

			if (!withinBB) {
				setBBoxOff(1);
			} else setBBoxOff(0);
		}
	}

	function getLinkLabel(link: LinkShape): string {
		const i = linkAttr.current.findIndex(l => l.source === link.source.id && l.target === link.target.id);
		if (i != -1)
			return linkAttr.current[i]['definition'];

		return 'Shift + Click or select `Define` from context menu'
	}

	function getNodeLabel(node: NodeShape): string {
		if (nodeLabelOpacity.current! <= 0.1) {
			return node.name
		}


		const i = nodeAttr.current.findIndex(n => n.id === node.id);
		if (i != -1)
			return nodeAttr.current[i]['definition'];

		return 'Shift + Click or select `Define` from context menu'
	}

	function handleSave() {
		const graphData: GraphData = {
			nodes: nodeCache.current,
			edges: linkCache.current,
			nodeAttr: nodeAttrCache.current,
			linkAttr: linkAttrCache.current
		}

		fetch(`/api/conceptmap?conceptMapId=${conceptMapId}`, {
			method: 'POST',
			body: `${JSON.stringify(graphData)}`,
			headers: {
				'Content-Type': 'text/plain'
			}
		}).then(res => {
			console.log(res.status)
		}).catch(err => console.error(err))
		
		nodeCache.current = [];
		linkCache.current = [];
		nodeAttrCache.current = [];
		linkAttrCache.current = [];
	}

	return (
		<div className="relative">
			<div className="absolute z-10 right-2 top-2">
				<Buttton type="text" onClick={handleSave}>Save</Buttton>
			</div>
			<div className='absolute bottom-5 z-10 flex gap-2'>
				<button onClick={viewState}>View State</button>
			</div>
			{graphVisible && (
				<ForceGraph2D
					ref={graphRef}
					autoPauseRedraw={false}
					width={graphShape.width}
					height={graphShape.height}
					backgroundColor="#FCFAF8"
					onBackgroundClick={backgroundClickHandler}

					onNodeClick={nodeClickHandler}
					onNodeRightClick={nodeRightClickHandle}
					onNodeHover={nodeHoverHandler}
					nodeCanvasObject={nodeCanvasCustomizer}
					nodeRelSize={10}
					nodeLabel={getNodeLabel}

					onLinkHover={linkHoverHandler}
					onLinkClick={linkClickHandler}
					linkCurvature={l => l.crossLink ? 0.18 : 0}
					linkColor={getLinkColor}
					linkHoverPrecision={6}
					linkWidth={getLinkWidth}
					linkLabel={getLinkLabel}

					graphData={{ nodes: nodes, links: links }}
					onRenderFramePre={() => {
						detectOffScreenActiveNode();
					}}
				/>
			)}
			<SubContainer/>
		</div>
	);
}
