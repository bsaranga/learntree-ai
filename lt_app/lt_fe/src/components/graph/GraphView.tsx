'use client'

import { toast } from "sonner"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { GraphTitle, Loader } from "./GraphUtils"
import { IConceptMapResponse } from "@/interfaces/conceptmap"
import { debounce, memoizeFn, neoFetchClient } from "@/helpers/clientUtils"
import { IEdge, INode } from "@/interfaces/graph"
import { ForceGraph2D } from "react-force-graph"
import chroma from 'chroma-js'

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapResponse}) {

    function getNodeColorByType(type: 'leaf' | 'shared' | 'hub' | 'sink' | undefined) {
        switch (type) {
            case 'leaf':
                return '#C5B56F'
            case 'shared':
                return '#D18CAA'
            case 'hub':
                return '#F59D8E'
            case 'sink':
                return '#99CDF5'
            default:
                return '#715D5D'
        }
    }
    const mGetNodeColorByType = memoizeFn(getNodeColorByType)

    function getNodeType(nodeData: any, id:string): 'leaf' | 'shared' | 'hub' | 'sink' | undefined {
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
    const mGetNodeType = memoizeFn(getNodeType)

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
    const mGetNodeColorByAction = memoizeFn(getNodeColorByAction)

    function getFontStyleByType(type: 'leaf' | 'shared' | 'hub' | 'sink' | undefined) {
        switch (type) {
            case 'leaf':
                return '8px Arial'
            case 'shared':
                return '10px Arial'
            case 'hub':
                return 'bold 10px Arial'
            case 'sink':
                return '10px Arial'
            default:
                return '10px Arial'
        }
    }
    const mGetFontStyleByType = memoizeFn(getFontStyleByType)

    function nodeCanvasCustomizer(
        node: any,
        ctx: CanvasRenderingContext2D,
        scale: number
    ) {
        let textY = 0;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const defaultRadius = 3;
        const nodeType = mGetNodeType(node.data, node.id);
        
        let currentNodeAction = 'none';

        if (hoveredNode.current?.id == node.id) {
            currentNodeAction = 'hover';
        } else if (selectedNode.current?.id == node.id) {
            currentNodeAction = 'select';
        }
    
        // Circle
        const bgCircle = new Path2D();
        const circle = new Path2D();
        const averageConnectionSize = (node.data.outgoing + node.data.incoming) / 2;
        const radius = (defaultRadius + 16*Math.log10(averageConnectionSize + 1)) / Math.sqrt(scale);

        bgCircle.arc(
            node.x as number,
            node.y as number,
            radius + 5/Math.sqrt(scale),
            0,
            2 * Math.PI,
            false
        )

        if (selectedNode.current?.id == node.id) {
            ctx.fillStyle = chroma(mGetNodeColorByType(nodeType)).brighten(0.9).saturate(-0.2).hex();
            ctx.fill(bgCircle);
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

        ctx.font = mGetFontStyleByType(nodeType);
        ctx.fillStyle = mGetNodeColorByAction(currentNodeAction, mGetNodeColorByType(nodeType));
        ctx.fill(circle);
    
        // Text
        ctx.fillStyle = "#343434";
        ctx.textAlign = "center";
        ctx.textRendering = 'optimizeLegibility';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${(node as INode).name}`, node.x as number, (node.y as number + textY));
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

    const [nodes, setNodes] = useState<INode[]>([]);
    const [edges, setEdges] = useState<IEdge[]>([]);
    const [dim, setDim] = useState({ width: null, height: null });

    const [progress, setProgress] = useState(0);
    const [showLoader, setShowLoader] = useState(progress < 100);

    const graphRef = useRef<any>(null);

    // Progress reporting
    useEffect(() => {
        const progressController = new AbortController();

        (async () => {
            try {
                const response = await neoFetchClient(`/cmapmetadata/${cmapMetadata.id}/progress`, { signal: progressController.signal })
                for await (const progress of (response.body as any)) {
                    
                    if (progressController.signal.aborted) {
                        break;
                    }

                    const chunk = (new TextDecoder().decode(progress)).split('\n').filter(n => n != '')

                    let selectedChunk = chunk[0]
                    if (chunk.length > 1) {
                        selectedChunk = chunk[chunk.length - 1]
                    }

                    if (Object.hasOwn(JSON.parse(selectedChunk), 'message')) {
                        switch (JSON.parse(selectedChunk).message) {
                            case 'task_not_started':
                                toast.error('Concept map initialization error, task not started');
                                setShowLoader(false);
                                break;
                            case 'task_completed':
                                setShowLoader(false);
                                break;
                            default:
                                break;
                        }
                    }

                    setProgress(Number(JSON.parse(selectedChunk).progress))
                }   
            } catch (error: any) {
                if (error.name === 'AbortError') {
                    console.log(error.message)
                } else {
                    console.error(error)
                }
            }
        })()

        return () => {
            progressController.abort();
            console.log('Component unmounted');
        }
    }, [setProgress, cmapMetadata.id])

    // Data fetching
    useEffect(() => {
        if (showLoader == false) {
            (async () => {
                try {
                    const response = await (await neoFetchClient(`/graph/${cmapMetadata.id}`)).json()
                    const nodes: INode[] = (response['nodes'] as any[]).map(n => {
                        return {
                            id: n.id,
                            name: n.name,
                            data: n.data
                        }
                    })
                    const edges: IEdge[] = (response['edges'] as any[]).map(e => {
                        return {
                            id: e.id,
                            source: e.from,
                            target: e.to,
                            data: e.data
                        }
                    })
                    setNodes(nodes)
                    setEdges(edges)
                } catch (error: any) {
                    console.error(error)
                }
            })()
        }
    }, [showLoader, cmapMetadata.id])

    // Graph configuration
    useEffect(() => {
        if (graphRef.current != null) {
            graphRef.current.d3Force('charge').strength(-150);
            graphRef.current.d3Force('link').distance((l: any) => {
                const len = 10;
                const scaling_factor = 0.26;
                const power = 1.75;
                const min_text_len = 12;
                const target_source_avg = (l.source.name.length + l.target.name.length) / 2;
                return len + scaling_factor * Math.pow(target_source_avg < min_text_len ? min_text_len : target_source_avg, power);
            });
        }
    }, [nodes, edges])

    // Resize Observer
    useEffect(() => {
        const stateSetter = debounce((contentRect: any) => {
            setDim({width: contentRect.width, height: contentRect.height});
        }, 500);

        const observer = new ResizeObserver((entries) => {
            const observedEntry = entries.filter(entry => entry.target.id == 'graph_container')[0];
            stateSetter(observedEntry.contentRect.toJSON());
        });

        const element = document.getElementById('graph_container');
        observer.observe(element as Element);
        
        return () => {
            observer.unobserve(element as Element);
            observer.disconnect();
        }
    }, [])

    console.log('graph view rendered')
    const selectedNode = useRef<any>(null)
    const hoveredNode = useRef<any>(null)

    return (
        <div className="h-full w-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            { showLoader ? <Loader message="Loading Concept Map" percentage={progress}/> : null }
            <div id="graph_container" className="bg-[#ffffff] debug-2 h-full">
                {
                    edges.length > 0 ?
                    <ForceGraph2D
                        ref={graphRef}
                        width={ dim.width ?? document.getElementById('graph_container')?.clientWidth }
                        height={ dim.height ?? document.getElementById('graph_container')?.clientHeight }
                        graphData={{ nodes: nodes, links: edges}}
                        nodeCanvasObject={nodeCanvasCustomizer}
                        onNodeClick={(node: any) => {
                            selectedNode.current = node;
                        }}
                        onNodeHover={(node: any) => {
                            hoveredNode.current = node;
                        }}
                        onBackgroundClick={() => {
                            selectedNode.current = null;
                            hoveredNode.current = null; 
                        }}
                        autoPauseRedraw={false}
                        d3VelocityDecay={0.44}
                        nodeRelSize={16}
                        linkColor={l => '#D8D8D8'}
                        linkCurvature={linkCurvatureCalc}
                    />
                    : null
                }
            </div>
        </div>
    )
}