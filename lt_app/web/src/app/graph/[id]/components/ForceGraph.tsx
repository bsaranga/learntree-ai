import chroma from 'chroma-js';
import { MutableRefObject, useCallback, useContext, useEffect, useLayoutEffect } from "react";
import { GraphContext } from "./GraphContext";
import ForceGraph2D from "react-force-graph-2d";
import { getGraphState, updateGraphState } from "@/state/graphState";
import { INode, NodeType } from '@/interfaces/graph';
import { ShowHideOptions } from './GraphOverlay';
import pubSub from '@/events/ModuleScopedPubSub';
import { useTheme } from 'next-themes';

interface GraphProps {
    graphContainerRef: React.RefObject<HTMLDivElement | null>,
    graphOverlayRef: MutableRefObject<any>,
    forceGraphRef: MutableRefObject<any>,
    peekerRef: React.RefObject<HTMLDivElement | null>,
    contextMenuRef: React.RefObject<HTMLDivElement | null>,
}

export default function ForceGraph({ graphContainerRef, forceGraphRef, graphOverlayRef, peekerRef, contextMenuRef }: GraphProps) {
    
    const {nodes, edges, graphDimensions, zoomToNode, zoomToFit, getShortestPathToNode } = useContext(GraphContext);
    const { theme } = useTheme();

    // Graph utility functions
    function getNodeColorByType(type: NodeType, isDarkMode?: boolean) {
        if (!isDarkMode) {
            switch (type) {
                case 'root':
                    return '#EF6F89'
                case 'hub':
                    return '#DF8993'
                case 'shared':
                    return '#C98AD6'
                case 'sink':
                    return '#C195D6'
                case 'leaf':
                    return '#9EAADA'
                default:
                    return '#D3D3D3'
            }
        } else {
            switch (type) {
                case 'root':
                    return '#860A31'
                case 'hub':
                    return '#B64052'
                case 'shared':
                    return '#DA35C1'
                case 'sink':
                    return '#8C4FA1'
                case 'leaf':
                    return '#427F9C'
                default:
                    return '#D3D3D3'
            }
        }
    }

    function getNodeType(nodeData: any, id:string): NodeType {
        
        if (Object.hasOwn(nodeData, "is_root") && nodeData.is_root) {
            return 'root'
        }

        if (nodeData.outgoing == 0 && nodeData.incoming == 1) {
            // LEAF NODES
            return 'leaf'
        }
        else if (nodeData.incoming == 1 && nodeData.outgoing == 1) {
            // SHARED NODES
            return 'shared'
        } else if (nodeData.outgoing > nodeData.incoming || nodeData.outgoing == nodeData.incoming) {
            // HUBS
            return 'hub'
        } else if (nodeData.incoming > nodeData.outgoing) {
            // SINKS
            return 'sink'
        }

        return undefined
    }

    function getNodeColorByAction(action: string, color: string) {
        switch (action) {
            case 'hover':
                return chroma(color).brighten(0.25).hex()
            case 'select':
                return chroma(color).brighten(0.25).hex()
            default:
                return color
        }
    }

    function getFontStyleByType(type: NodeType) {
        switch (type) {
            case 'leaf':
                return '8px Arial'
            case 'shared':
                return '10px Arial'
            case 'hub':
                return 'bold 10px Arial'
            case 'root':
                return 'bold 16px Arial'
            case 'sink':
                return '10px Arial'
            default:
                return '10px Arial'
        }
    }
    
    function renderNodeHoverActions() {

        const { selectedNode, selectedLink, activeSelectionType } = getGraphState();
        let screenCoords: {x: number, y: number} | null = null;

        if (forceGraphRef.current && (selectedNode || selectedLink)) {

            if (activeSelectionType == 'node') {
                screenCoords = forceGraphRef.current.graph2ScreenCoords(selectedNode?.x, selectedNode?.y);
                
            } else if (activeSelectionType == 'edge') {
                const linkMidPoint = getMidPointBetweenNodes(selectedLink?.source, selectedLink?.target);
                screenCoords = forceGraphRef.current.graph2ScreenCoords(linkMidPoint.x, linkMidPoint.y);
            }

            if (contextMenuRef.current && screenCoords) {
                const clientRect = contextMenuRef.current.getBoundingClientRect();
                contextMenuRef.current.style.translate = `${Number(screenCoords.x) - (clientRect.width/2)}px ${Number(screenCoords.y) - (clientRect.height/2)}px`;
            }
        }

        if (forceGraphRef.current && selectedNode) {
            const selectedNodeCoords = forceGraphRef.current.graph2ScreenCoords(selectedNode.x, selectedNode.y);
            
            if (peekerRef.current) {
                const clientRect = peekerRef.current.getBoundingClientRect();
                peekerRef.current.style.translate = `${Number(selectedNodeCoords.x) - (clientRect.width/2)}px ${Number(selectedNodeCoords.y) + 40}px`;
            }
        }

        if (forceGraphRef.current && selectedLink) {
            if (peekerRef.current) {
                const clientRect = peekerRef.current.getBoundingClientRect();
                peekerRef.current.style.translate = `${Number(screenCoords?.x) - (clientRect.width/2)}px ${Number(screenCoords?.y)}px`;
            }
        }
    }

    function getMidPointBetweenNodes(node1: any, node2: any) {
        const midX = (node1.x + node2.x) / 2;
        const midY = (node1.y + node2.y) / 2;
        return { x: midX, y: midY };
    }

    function drawCurvedLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, curvature: number) {
        // Clamp curvature between 0 and 1
        curvature = Math.max(0, Math.min(1, curvature));
    
        // Midpoint between start and end
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
    
        // Direction perpendicular to the line (normalized)
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.hypot(dx, dy);
        const nx = -dy / length;
        const ny = dx / length;
    
        // Maximum offset for full arc: half the distance between points
        const maxOffset = length / 2;
    
        // Control point for Bézier curve
        const cx = mx + curvature * maxOffset * nx;
        const cy = my + curvature * maxOffset * ny;
    
        // Draw the curve
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
    }

    function linkCurvatureCalc(link: any) {
        let min = 0;
        let max = 1;
        const scale = 0.00015;

        if (Object.hasOwn(link, 'target')) {
            const averageLength = (new String(link.source.name).length + new String(link.target.name).length) / 2;
            const txtPow = scale * Math.pow(averageLength, 2);
            min = Math.min(min, txtPow);
            max = Math.max(max, txtPow);
            if (min == max) {
                return 0;
            } else {
                return (txtPow - min) / (max - min);
            }
        }

        return 0
    }

    function getLinkColor(link: any) {
        // color shortest-path
        const { selectedLink, hoveredLink, shortestPathToNode, isDarkMode } = getGraphState();

        if (shortestPathToNode) {
            if (shortestPathToNode.some((n: any) => n.id == link.source.id) && shortestPathToNode.some((n: any) => n.id == link.target.id)) {
                return '#EF6F89';
            }
        }

        if (hoveredLink && hoveredLink.id == link.id) {
            return isDarkMode ? '#446988' : '#3584A3'
        }

        if (selectedLink && selectedLink.id == link.id) {
            return isDarkMode ? '#2470B3' : '#19249F'
        }

        if (Object.hasOwn(link.data, 'peeked') && link.data.peeked) {
            return isDarkMode ? '#008FAC' : '#959595'
        }
        
        // default color
        return isDarkMode ? '#2B475F' : '#D8D8D8'
    }

    function linkCanvasCustomizer(link: any, ctx: CanvasRenderingContext2D, scale: number) {
        const sourceNode = nodes.find(node => node.id == link.source.id);
        const targetNode = nodes.find(node => node.id == link.target.id);
        
        if (sourceNode && targetNode) {
            ctx.lineWidth = 1.56 / Math.sqrt(scale);
            ctx.strokeStyle = getLinkColor(link);
            ctx.fillStyle = getLinkColor(link);

            const curvature = linkCurvatureCalc(link);
            
            drawCurvedLine(ctx, sourceNode.x, sourceNode.y, targetNode.x, targetNode.y, curvature);
        }
    }

    function nodeCanvasCustomizer(
        node: any,
        ctx: CanvasRenderingContext2D,
        scale: number
    ) {
        
        renderNodeHoverActions();

        if (Object.hasOwn(node, 'data')) {
            
            const { selectedNode, hoveredNode, isDarkMode } = getGraphState();

            let textY = 0;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";

            const defaultRadius = 3;
            const nodeType = getNodeType(node.data, node.id);
            
            let currentNodeAction = 'none';

            if (hoveredNode?.id == node.id) {
                currentNodeAction = 'hover';
            } else if (selectedNode?.id == node.id) {
                currentNodeAction = 'select';
            }
        
            // Circle
            const bgCircle = new Path2D();
            const circle = new Path2D();
            const peekedBgCircle = new Path2D();
            const explainedBgCircle = new Path2D();

            const averageConnectionSize = (Math.pow(node.data.outgoing, 2.0) + Math.pow(node.data.incoming, 2.0)) / 2;
            const radius = (defaultRadius + 10*Math.log10(averageConnectionSize + 1)) / Math.sqrt(scale);

            // add the radius
            node.data = {...node.data, radius};

            const outer_radius = radius + 6/Math.sqrt(scale);
            const peeked_radius = radius + 2.5/Math.sqrt(scale);
            const explained_radius = radius + 5/Math.sqrt(scale);

            node.data = {...node.data, outer_radius};

            bgCircle.arc(
                node.x as number,
                node.y as number,
                (node.data.peeked || node.data.explained) ? outer_radius + 1.5 : outer_radius,
                0,
                2 * Math.PI,
                false
            )

            peekedBgCircle.arc(
                node.x as number,
                node.y as number,
                peeked_radius,
                0,
                2 * Math.PI,
                false
            )

            explainedBgCircle.arc(
                node.x as number,
                node.y as number,
                explained_radius,
                0,
                2 * Math.PI,
                false
            )

            if (selectedNode?.id == node.id) {
                ctx.fillStyle = isDarkMode ? chroma(getNodeColorByType(nodeType, isDarkMode)).brighten(0.75).desaturate(0.2).hex()
                                : chroma(getNodeColorByType(nodeType, isDarkMode)).darken(0.2).saturate(0.4).hex();
                ctx.fill(bgCircle);
            }

            if (node.data.explained) {
                ctx.fillStyle = isDarkMode ? chroma.mix(getNodeColorByType(nodeType, isDarkMode), 'rgb(75 156 210)', 0.8, 'rgb').hex()
                                : chroma.mix(getNodeColorByType(nodeType, isDarkMode), 'rgb(55 178 255)', 0.5, 'rgb').brighten(0.7).desaturate(0.1).hex();
                ctx.fill(explainedBgCircle);
            }

            if (node.data.peeked) {
                ctx.fillStyle = isDarkMode ? chroma.mix(getNodeColorByType(nodeType, isDarkMode), 'rgb(218 176 255)', 0.8, 'rgb').hex()
                                : chroma.mix(getNodeColorByType(nodeType, isDarkMode), 'rgb(214 214 114)', 0.5, 'rgb').brighten(0.66).desaturate(0.25).hex();
                ctx.fill(peekedBgCircle);
            }

            circle.arc(
                node.x as number,
                node.y as number,
                radius,
                0,
                2 * Math.PI,
                false
            )
            
            if (nodeType == 'leaf') {
                textY = 10;
            }

            ctx.font = getFontStyleByType(nodeType);
            ctx.fillStyle = getNodeColorByAction(currentNodeAction, getNodeColorByType(nodeType, isDarkMode));
            ctx.fill(circle);
        
            // Text
            const textOpacity = 1 - 0.1*(1 / Math.pow(scale, 2));
            updateGraphState('labelSwitch', textOpacity < 0.5);
		    ctx.fillStyle = isDarkMode ? `rgba(255,255,255,${textOpacity})` : `rgba(0,0,0,${textOpacity})`;
            ctx.textAlign = "center";
            ctx.textRendering = 'optimizeLegibility';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${(node as INode).name}`, node.x as number, (node.y as number + textY));
        }
    }

    const resetSelections = useCallback(() => {
        updateGraphState('selectedNode', null);
        updateGraphState('selectedLink', null);
        updateGraphState('hoveredNode', null);
        updateGraphState('hoveredLink', null);
        updateGraphState('activeSelectionType', null);
        updateGraphState('shortestPathToNode', null);
        graphOverlayRef.current.hide();
        pubSub.publish('globalBlur');
    }, [graphOverlayRef]);

    // Subscriptions
    useEffect(() => {
        const unsubscribeNodeSelection = pubSub.subscribe('triggerNodeSelection', (node: INode) => {
            // setTimeout needed here to ensure the explanations component is mounted
            const to = setTimeout(() => {
                resetSelections();
                updateGraphState('selectedNode', node);
                updateGraphState('activeSelectionType', 'node');
                updateGraphState('shortestPathToNode', getShortestPathToNode(node));

                const options: ShowHideOptions = {
                    expanded: (node.data?.expanded || node.data?.is_root) ?? false,
                    explained: node.data?.explained || false,
                    type: 'node',
                    nodePeeked: Object.hasOwn(node.data, 'peeked') && node.data.peeked,
                    peekerLabel: node.name,
                    peekerSnippet: Object.hasOwn(node.data, 'peekedSnippet') && node.data.peekedSnippet,
                }

                graphOverlayRef.current.show(options);

                zoomToNode(node);

                if (node.data?.explained) {
                    pubSub.publish('setActiveTopic', node.name);
                    pubSub.publish('fetchDocuments');
                }
            }, 0);
        });

        return () => {
            unsubscribeNodeSelection();
        }
    }, [zoomToNode, getShortestPathToNode, resetSelections, graphOverlayRef]);

    // Querying DOM specific things
    useLayoutEffect(() => {
        function handleMatch(match: MediaQueryListEvent) {
            const isDarkMode = match.matches;
            updateGraphState('isDarkMode', isDarkMode);
        }

        if (theme == 'system') {
            const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
            updateGraphState('isDarkMode', isDarkMode);
        } else if (theme == 'dark') {
            updateGraphState('isDarkMode', true);
        } else {
            updateGraphState('isDarkMode', false);
        }

        // Add event listener for changes in the color scheme
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', handleMatch);

        return () => {
            window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', handleMatch);
        }
    }, [theme]);

    console.log('ForceGraph rendered with nodes:', nodes.length, 'and edges:', edges.length);

    return (
        <div ref={graphContainerRef} id="graph_container" className="bg-[#ffffff] dark:bg-[#161515] h-full">
            {
                (nodes.length > 0 || (nodes.length > 0 && edges.length > 0)) ?
                <ForceGraph2D
                    ref={forceGraphRef}
                    width={ graphDimensions.width ?? document.getElementById('graph_container')?.clientWidth }
                    height={ graphDimensions.height ?? document.getElementById('graph_container')?.clientHeight }
                    graphData={{ nodes: nodes, links: edges}}
                    nodeCanvasObject={nodeCanvasCustomizer}
                    linkCanvasObject={linkCanvasCustomizer}
                    minZoom={0.15}
                    maxZoom={2.5}
                    onNodeClick={(node: any) => {
                        resetSelections();
                        updateGraphState('selectedNode', node);
                        updateGraphState('activeSelectionType', 'node');
                        
                        const options: ShowHideOptions = {
                            expanded: (node.data?.expanded || node.data?.is_root) ?? false,
                            explained: node.data?.explained || false,
                            type: 'node',
                            nodePeeked: Object.hasOwn(node.data, 'peeked') && node.data.peeked,
                            peekerLabel: node.name,
                            peekerSnippet: Object.hasOwn(node.data, 'peekedSnippet') && node.data.peekedSnippet,
                        }

                        graphOverlayRef.current.show(options);
                        //zoomToNode(node);
                        updateGraphState('shortestPathToNode', getShortestPathToNode(node));

                        if (node.data?.explained) {
                            pubSub.publish('changeTab', 'explanation');
                            const to = setTimeout(() => {
                                pubSub.publish('setActiveTopic', node.name);
                                pubSub.publish('fetchDocuments');
                                clearTimeout(to);
                            }, 10);
                        }
                    }}
                    onNodeHover={(node: any) => {
                        updateGraphState('hoveredNode', node);
                    }}
                    onBackgroundClick={() => {
                        resetSelections();
                    }}
                    onLinkClick={(link: any) => {
                        resetSelections();
                        updateGraphState('activeSelectionType', 'edge');
                        updateGraphState('selectedLink', link);
                        const sourceNode = link.source;
                        const targetNode = link.target;
                        zoomToFit(sourceNode, targetNode);

                        const options: ShowHideOptions = {
                            expanded: false,
                            explained: false,
                            type: 'edge',
                            edgePeeked: Object.hasOwn(link.data, 'peeked') && link.data.peeked,
                            peekerLabel: `${link.source.name} -> ${link.target.name}`,
                            peekerSnippet: Object.hasOwn(link.data, 'peekedSnippet') && link.data.peekedSnippet,
                        }
                        graphOverlayRef.current.show(options);
                    }}
                    onLinkHover={(link => {
                        updateGraphState('hoveredLink', link);
                    })}
                    autoPauseRedraw={false}
                    nodeLabel={n => getGraphState().labelSwitch ? n.name : ''}
                    linkLabel={l => `${l.source.name} -> ${l.target.name}`}
                    d3VelocityDecay={0.44}
                    nodeRelSize={15}
                    linkColor={getLinkColor}
                    linkHoverPrecision={20}
                />
                : null
            }
        </div>
    )
}