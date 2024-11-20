'use client'

import { useEffect, useRef, useState } from "react"
import { GraphTitle, Loader } from "./GraphUtils"
import { IConceptMapResponse } from "@/interfaces/conceptmap"
import { neoFetchClient } from "@/lib/clientUtils"
import { toast } from "sonner"
import { IEdge, INode } from "@/interfaces/graph"
import { ForceGraph2D } from "react-force-graph"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapResponse}) {

    function nodeCanvasCustomizer(
        node: any,
        ctx: CanvasRenderingContext2D,
        scale: number
    ) {
        let fontSize = 10;
        let textY = 0;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        const defaultRadius = 3;
    
        // Circle
        const bgCircle = new Path2D();
        const circle = new Path2D();
        const averageConnectionSize = (node.data.outgoing + node.data.incoming) / 2;
        const radius = (defaultRadius + 16*Math.log10(averageConnectionSize + 1)) / Math.sqrt(scale);

        circle.arc(
            node.x as number,
            node.y as number,
            radius,
            0,
            2 * Math.PI,
            false
        )
        
        if (node.data.outgoing == 0 && node.data.incoming == 1) {
            // LEAF NODES
            ctx.fillStyle = "#3A6D8C";
            textY = 10;
        }
        else if (node.data.incoming == 1 && node.data.outgoing == 1) {
            // SHARED NODES
            fontSize = 12;
            ctx.fillStyle = "#6A9AB0";
        } else if (node.data.outgoing > node.data.incoming) {
            // HUBS
            fontSize = 14;
            ctx.fillStyle = "#F59D8E";
        } else if (node.data.incoming > node.data.outgoing) {
            // SINKS
            ctx.fillStyle = "#DC99F5"
            fontSize = 12;
        }
    
        ctx.fill(circle);
    
        // Text
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = "#242424";
        ctx.textAlign = "center";
        ctx.textRendering = 'optimizeLegibility';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${(node as INode).name}`, node.x as number, (node.y as number + textY));
    }

    const [nodes, setNodes] = useState<INode[]>([])
    const [edges, setEdges] = useState<IEdge[]>([])

    const [progress, setProgress] = useState(0)
    const [showLoader, setShowLoader] = useState(progress < 100)

    const graphRef = useRef<any>(null)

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
                    const chunk = new TextDecoder().decode(progress)

                    if (Object.hasOwn(JSON.parse(chunk), 'message')) {
                        switch (JSON.parse(chunk).message) {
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

                    setProgress(Number(JSON.parse(chunk).progress))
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
            graphRef.current.d3Force('charge').strength(-80);
            graphRef.current.d3Force('link').distance((l: any) => {
                const len = 5;
                const scaling_factor = 0.3;
                const power = 2;
                const min_text_len = 12;
                const target_source_avg = (l.source.name.length + l.target.name.length) / 2;
                return len + scaling_factor * Math.pow(target_source_avg < min_text_len ? min_text_len : target_source_avg, power);
            });
        }
    }, [nodes, edges])

    console.log('graph view rendered')
    return (
        <div className="h-full w-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            { showLoader ? <Loader message="Loading Concept Map" percentage={progress}/> : null }
            <div className="bg-[#ffffff]">
                {
                    edges.length > 0 ?
                    <ForceGraph2D
                        ref={graphRef}
                        width={document.body.clientWidth - 4} 
                        height={document.body.clientHeight - 58} 
                        graphData={{ nodes: nodes, links: edges}}
                        nodeCanvasObject={nodeCanvasCustomizer}
                        onNodeClick={(node: any) => {console.log(node.data)}}
                        d3VelocityDecay={0.44}
                        nodeRelSize={14}
                        linkColor={l => '#D8D8D8'}
                        linkCurvature={(l) => {
                            let min = 0;
                            let max = 1;
                            const scale = 0.00020;

                            if (Object.hasOwn(l, 'target')) {
                                const txtPow = scale * Math.pow(new String(l.target.name).length, 2);
                                min = Math.min(min, txtPow);
                                max = Math.max(max, txtPow);
                                if (min == max) {
                                    return 0;
                                } else {
                                    return (txtPow - min) / (max - min);
                                }
                            }

                            return 0
                        }}
                    />
                    : null
                }
            </div>
        </div>
    )
}