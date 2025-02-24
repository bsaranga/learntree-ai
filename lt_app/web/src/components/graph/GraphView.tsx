'use client'

// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import chroma from 'chroma-js'
import { GraphTitle } from "./GraphUtils"
import GenAIModel from "@/enums/genAIModels"
import { ForceGraph2D } from "react-force-graph"
import { IEdge, INode } from "@/interfaces/graph"
import { CmapCreate } from "@/dtos/request/cmapcreate"
import { CmapMetadata } from "@/dtos/response/cmapmetadata"
import { MouseEvent, useEffect, useMemo, useRef, useState } from "react"
import cmapInitializationStreamParser from "@/parsers/conceptMapInitParser"
import { debounce, memoizeFn, neoFetchClient } from "@/helpers/clientUtils"
import { nanoId } from '../lib/utils'
import { PlusIcon } from 'lucide-react'
import { ExpandNodeDTO } from '@/dtos/request/expandnode'
import nodeExpansionStreamParser from '@/parsers/nodeExpansionParser'
import { Node, SubGraphDTO } from '@/dtos/request/subgraph'
import { createCustomEvent, publishEvent, subscribe } from '@/events/PubSub'
import { randomPointOnCircle } from '@/helpers/graphUtils'

const DEBUG = false;
const sha256 = new hashes.SHA256;

function markCmapAsInitialized(cmapId: string): Promise<Response> {
    return neoFetchClient(`/cmapmetadata/markasinit/${cmapId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        }
    });
}

function isCmapInitialized(cmapId: string): Promise<Response> {
    return neoFetchClient(`/cmapmetadata/isinit/${cmapId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });
}

const cmapInitAbortController = new AbortController();
cmapInitAbortController.signal.addEventListener('abort', (ev) => {
    console.log(ev);
    console.log('REQUEST ABORTED...');
})

export default function GraphView({cmapMetadata}: {cmapMetadata: CmapMetadata}) {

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

    const mGetNodeColorByType = memoizeFn(getNodeColorByType);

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

    const mGetNodeType = memoizeFn(getNodeType);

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
    
    const mGetNodeColorByAction = memoizeFn(getNodeColorByAction);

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

    const mGetFontStyleByType = memoizeFn(getFontStyleByType);

    function renderNodeHoverActions() {
        if (graphRef.current && selectedNode.current) {
            const screenCoords = graphRef.current.graph2ScreenCoords(selectedNode.current.x, selectedNode.current.y);
            if (hoveringElement.current) {
                
                if (Object.hasOwn(selectedNode.current.data, "is_root") && selectedNode.current.data.is_root) {
                    hoveringElement.current.style.display = 'none';
                } else {
                    hoveringElement.current.style.display = 'block';
                    const clientRect = hoveringElement.current.getBoundingClientRect();
                    hoveringElement.current.style.translate = `${Number(screenCoords.x) - (clientRect.width/2)}px ${Number(screenCoords.y) - (clientRect.height/2)}px`;
                }
            }
        } else if (selectedNode.current == null) {
            if (hoveringElement.current) {
                hoveringElement.current.style.display = 'none';
            }
        }
    }

    function nodeCanvasCustomizer(
        node: any,
        ctx: CanvasRenderingContext2D,
        scale: number
    ) {
        
        renderNodeHoverActions();

        if (Object.hasOwn(node, 'data')) {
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

    // Abort Controllers
    const nodeExpansionRequestAbortController = new AbortController();
    nodeExpansionRequestAbortController.signal.addEventListener('abort', (ev) => {
        console.log(ev);
        console.log('REQUEST ABORTED...');
    });  

    const [nodes, setNodes] = useState<INode[]>([]);
    const [edges, setEdges] = useState<IEdge[]>([]);
    const [initialized, setInitialized] = useState(false);
    const [dim, setDim] = useState({ width: null, height: null });

    function setActiveTopic(topic: string, node?: any) {
        if (node) {
            const {x, y} = node;
            graphRef.current.zoom(2, 1000);
            graphRef.current.centerAt(x, y, 1000);
        }
        publishEvent(createCustomEvent('setActiveTopic', topic));
    }

    const cmapId = useRef<string>(cmapMetadata.id);
    const graphRef = useRef<any>(null);
    
    // the root changes during each node expansion
    const currentRoot = useRef<any>({});

    const nodeIds = useRef<string[]>([]);
    const tempNodes = useRef<INode[]>([]);
    const tempEdges = useRef<IEdge[]>([]);
    const chunkIdBuffer = useRef<string>('');

    const payload: CmapCreate = useMemo(() => {
        const metadata = cmapMetadata;
        return {
            prompt: metadata.prompt,
            name: metadata.name,
            field: metadata.field,
            init_num: 7
        } as CmapCreate;  
    }, [cmapMetadata]);

    // Graph Creation Utils
    function createNewNode(name: string, type: 'root' | 'related' = 'related'):INode {

        if (type == 'root') {
            return {
                id: sha256.hex(name.replace(" ", "").toLowerCase()),
                name: name,
                data: {
                    chunk_id: chunkIdBuffer.current,
                    incoming: 0,
                    outgoing: 0,
                    is_root: true,
                    timestamp: new Date().toISOString()
                }
            }
        }

        if (selectedNode.current) {
            const [insX, insY] = randomPointOnCircle(selectedNode.current.x, selectedNode.current.y, 5);
            return {
                id: sha256.hex(name.replace(" ", "").toLowerCase()),
                name: name,
                data: {
                    chunk_id: chunkIdBuffer.current,
                    incoming: 1,
                    outgoing: 0,
                    timestamp: new Date().toISOString()
                },
                x: insX,
                y: insY
            }
        }

        return {
            id: sha256.hex(name.replace(" ", "").toLowerCase()),
            name: name,
            data: {
                chunk_id: chunkIdBuffer.current,
                incoming: 1,
                outgoing: 0,
                timestamp: new Date().toISOString()
            }
        }
        
    }

    function saveGraphChunk(cmap_id: string) {
        // map before saving, we don't want to save full fledged nodes
        // in source and target

        const subGraphDTO: SubGraphDTO = {
            cmap_id: cmap_id,
            graph_data: {
                nodes: tempNodes.current.map(node => ({
                    id: node.id,
                    node_data: JSON.stringify({
                        name: node.name,
                        ...node.data
                    }),
                    timestamp: node.data.timestamp
                })),
                edges: tempEdges.current.map(edge => ({
                    id: edge.id,
                    source: edge.source.id,
                    target: edge.target.id,
                    edge_data: JSON.stringify({
                        ...edge.data
                    }),
                    timestamp: edge.data.timestamp
                }))
            }
        }

        console.log(subGraphDTO);

        neoFetchClient('/graph', {
            method: 'POST',
            body: JSON.stringify(subGraphDTO),
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((response) => {
            response.json().then(data => {
                console.log(data);
            });
        }).catch(error => console.error(error))
        .finally(() => {
            // clear
            tempNodes.current = [];
            tempEdges.current = [];
        });
    };

    function updateNodes(nodes: INode[]) {
        const mappedNodes: Node[] = nodes.map((node: INode) => ({
            id: node.id,
            node_data: JSON.stringify({name: node.name, ...node.data}),
            timestamp: node.data['timestamp']
        }));

        neoFetchClient('/graph/node', {
            method: 'PUT',
            body: JSON.stringify(mappedNodes),
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((response) => {
            response.json().then(data => {
                console.log(data);
            });
        }).catch(error => console.error(error));
    }

    // Event Listener
    

    // Data loader
    useEffect(() => {
        const metadata = cmapMetadata;
        isCmapInitialized(metadata.id).then(res => {
            res.json().then(data => {
                if (!data['initialized']) {
                    neoFetchClient('/cmap/init', {
                        method: 'POST',
                        body: JSON.stringify(payload),
                        headers: {
                            'Content-Type': 'application/json',
                            'GenAIModel': GenAIModel.GPT4o
                        },
                        signal: cmapInitAbortController.signal
                    }).then((response) => {
                        
                        try {
                            const reader = response.body?.getReader()!;
                            chunkIdBuffer.current = nanoId(); // we maintain a constant chunk id for each chunk of data
                            
                            // the callback in the below function executes in a while loop for each chunk of data
                            cmapInitializationStreamParser(reader, (payload, type) => {
                                
                                if (payload) {
                                    
                                    if (type == 'root_concept') {
                                        setActiveTopic(payload);
                                    }
                                    
                                    const currentNode: INode = createNewNode(payload);
                
                                    setNodes(nodes => {
                                        if (type == 'root_concept') {
                                            currentRoot.current = createNewNode(payload, 'root');
                                            tempNodes.current = [...nodes, currentRoot.current];
                                            return [...nodes, currentRoot.current];
                                        } else {
                                            const mappedNodes = nodes.map((node) => {
                                                if (node.id == currentRoot.current.id) {
                                                    node.data.outgoing += 1;
                                                }
                                                return node;
                                            });
                                            
                                            tempNodes.current = [...mappedNodes, currentNode];
                                            return [...mappedNodes, currentNode];
                                        }
                                    });
                
                                    setEdges(edges => {
                                        if (type == 'related_concepts') {
                                            const newEdge: IEdge = {
                                                id: sha256.hex(`${currentRoot.current.name.replace(" ", "").toLowerCase()}->${currentNode.name.replace(" ", "").toLowerCase()}`),
                                                source: currentRoot.current.id as string,
                                                target: currentNode.id as string,
                                                data: {
                                                    chunk_id: chunkIdBuffer.current,
                                                    timestamp: new Date().toISOString()
                                                }
                                            };
                                            tempEdges.current = [...edges, newEdge]
                                            return [...edges, newEdge];
                                        } else {
                                            tempEdges.current = [...edges];
                                            return [...edges]
                                        };
                                    });
                                }
                            });

                            reader.closed.then(() => {
                                markCmapAsInitialized(metadata.id).then((res) => {
                                    res.json().then(data => {
                                        if (Object.hasOwn(data, 'initialized') && data['initialized']) {
                                            
                                            setInitialized(true);
                                            saveGraphChunk(metadata.id);
                                        }
                                    });
                                }).catch(error => console.error(error));
                            });
                        } catch (error) {
                            console.error(error);
                            cmapInitAbortController.abort('An error occurred while initializing cmap');
                        }
                    })
                    .catch((error) => {
                        console.error(error);
                    });
                } else {
                    setInitialized(true);
                }
            })
        });

    }, [payload, cmapMetadata]);

    // Post-initialized data loader
    useEffect(() => {
        if (initialized && nodes.length == 0 && edges.length == 0) {
            console.log('pre-existing cmap, load graph...');
            neoFetchClient(`/graph/${cmapId.current}`).then((response) => {
                response.json().then((data: SubGraphDTO) => {
                    const rootTopic = JSON.parse(data.graph_data.nodes[0].node_data)['name'];
                    setActiveTopic(rootTopic);
                    
                    const newNodes: INode[] = data.graph_data.nodes.map((node) => ({
                        id: node.id,
                        name: JSON.parse(node.node_data)['name'],
                        data: JSON.parse(node.node_data)
                    }));

                    const newEdges: IEdge[] = data.graph_data.edges.map((edge) => ({
                        id: edge.id,
                        source: edge.source,
                        target: edge.target,
                        data: JSON.parse(edge.edge_data)
                    }));
                    
                    setNodes(newNodes);
                    setEdges(newEdges);
                    nodeIds.current = [...data.graph_data.nodes.map((node) => node.id)]
                })
            }).catch(err => console.error(err));
        }
    }, [initialized, nodes, edges])

    // Graph configuration
    useEffect(() => {
        if (initialized) {
            if (graphRef.current != null) {
                graphRef.current.d3Force('charge').strength(-100);
                graphRef.current.d3Force('link').distance((l: any) => {
                    const len = 10;
                    const scaling_factor = 0.26;
                    const power = 1.75;
                    const min_text_len = 12;
                    const target_source_avg = (l.source.name.length + l.target.name.length) / 2;
                    return len + scaling_factor * Math.pow(target_source_avg < min_text_len ? min_text_len : target_source_avg, power);
                });
            }
        }
    }, [initialized, nodes, edges])

    // Resize Observer
    useEffect(() => {
        if (initialized) {
            const stateSetter = debounce((contentRect: any) => {
                setDim({width: contentRect.width, height: contentRect.height});
            }, 250);
    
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
        }
    }, [initialized])

    console.log('graph view rendered')
    const selectedNode = useRef<any>(null)
    const hoveredNode = useRef<any>(null)
    const hoveringElement = useRef<HTMLDivElement>(null)
    const lastSignificantTimeIndicator = useRef<any>(null);

    function handleNodeExpand(event: MouseEvent): void {
        event.preventDefault();
        console.log(selectedNode.current)
        // we need to keep track of the current root node
        currentRoot.current = selectedNode.current;

        const expandNodePayload: ExpandNodeDTO = {
            metadata: {
                cmap_id: cmapMetadata.id,
                title: cmapMetadata.name,
                field: cmapMetadata.field
            },
            selected_node: selectedNode.current.name,
            num_sub_concepts: 5,
        }

        try {
            neoFetchClient('/graph/node/expand', {
                method: 'POST',
                body: JSON.stringify(expandNodePayload),
                headers: {
                    'Content-Type': 'application/json',
                    'GenAIModel': GenAIModel.GPT4o
                },
                signal: nodeExpansionRequestAbortController.signal
            }).then((response) => {
                try {
                    const reader = response.body?.getReader()!;
                
                    chunkIdBuffer.current = nanoId();
        
                    nodeExpansionStreamParser(reader, (payload) => {
                        const newNode = createNewNode(payload);
                        const existingNode = nodes.filter((node) => node.id == newNode.id)[0];
                        setNodes(nodes => {
                            if (!existingNode) {
                                const mappedNodes = nodes.map((node) => {
                                    if (node.id == currentRoot.current.id) {
                                        node.data.outgoing += 1;
                                        node.data.timestamp = new Date().toISOString();
                                        currentRoot.current = node;
                                    }
                                    return node;
                                });
                                tempNodes.current.push(newNode);
                                return [...mappedNodes, newNode];
                            }
                            return nodes;
                        });
        
                        setEdges(edges => {
                            if (!existingNode) {
                                const newEdge: IEdge = {
                                    id: sha256.hex(`${currentRoot.current.name.replace(" ", "").toLowerCase()}->${newNode.name.replace(" ", "").toLowerCase()}`),
                                    source: currentRoot.current.id as string,
                                    target: newNode.id as string,
                                    data: {
                                        chunk_id: chunkIdBuffer.current,
                                        timestamp: new Date().toISOString()
                                    }
                                };
                                tempEdges.current.push(newEdge);
                                return [...edges, newEdge];
                            }
        
                            const newEdge: IEdge = {
                                id: sha256.hex(`${currentRoot.current.name.replace(" ", "").toLowerCase()}->${existingNode.name.replace(" ", "").toLowerCase()}`),
                                source: currentRoot.current.id as string,
                                target: existingNode.id as string,
                                data: {
                                    chunk_id: chunkIdBuffer.current,
                                    timestamp: new Date().toISOString()
                                }
                            };
        
                            tempEdges.current.push(newEdge);
                            return [...edges, newEdge]
                        });
                    });
        
                    reader.closed.then(() => {
                        saveGraphChunk(cmapMetadata.id);
                        updateNodes([currentRoot.current]);
                    });
                } catch (error) {
                    console.error(error);
                    nodeExpansionRequestAbortController.abort('An error occurred while expanding node');        
                }
            });
        } catch (error) {
            console.error(error);
            nodeExpansionRequestAbortController.abort('An error occurred while expanding node');
        }
    }

    function __handleShowState() {
        console.log(nodes);
        console.log(edges);
        console.log(graphRef.current);
    }

    return (
        <div className="h-full w-full flex flex-col">
            {
                DEBUG &&
                <div className='flex justify-center items-center bg-[#bdbdbd] p-2 z-50'>
                    <button onClick={__handleShowState} className='bg-black text-white p-1 text-xs'>Show State</button>
                </div>
            }
            <div id='overlay' style={{width: dim.width!, height: dim.height!}} className='absolute pointer-events-none z-10 overflow-hidden'>
                <div ref={hoveringElement} className='w-12 h-12'>
                    <div onClick={handleNodeExpand} title='Expand' className='group pointer-events-auto translate-x-[40px] translate-y-[0px] p-[2px] w-fit h-fit cursor-pointer rounded-full bg-red-400 hover:bg-[#ff5353]'>
                        <PlusIcon className='text-white' size={18} />
                    </div>
                </div>
            </div>
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            <div id="graph_container" className="bg-[#ffffff] h-full">
                {
                    (nodes.length > 0 && edges.length > 0) ?
                    <ForceGraph2D
                        ref={graphRef}
                        width={ dim.width ?? document.getElementById('graph_container')?.clientWidth }
                        height={ dim.height ?? document.getElementById('graph_container')?.clientHeight }
                        graphData={{ nodes: nodes, links: edges}}
                        nodeCanvasObject={nodeCanvasCustomizer}
                        onNodeClick={(node: any) => {
                            selectedNode.current = node;
                            setActiveTopic(node.name, node);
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