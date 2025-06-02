'use client'

import { CircleHelp, Eye, PlusIcon } from "lucide-react"
import { forwardRef, MouseEvent, useContext, useEffect, useImperativeHandle, useState } from "react"
import Spinner from "../../../../components/elements/Spinner"
import { AnimatePresence, motion } from "motion/react"
import { neoFetchClient } from "@/helpers/clientUtils"
import GenAIModel from "@/enums/genAIModels"
import directStreamParser from "@/parsers/directParser"
import { NodePeekDTO } from "@/dtos/request/nodepeek"
import { GraphContext } from "./GraphContext"
import { addToEdgesToBeUpdatedCache, addToNodesToBeUpdatedCache, getGraphState, updateGraphState } from "@/state/graphState"
import { EdgePeekDTO } from "@/dtos/request/edgepeek"
import PubSub from "@/events/ModuleScopedPubSub"
import DotsAnimation from "@/app/webtest/DotsAnimation"

interface GraphOverlayProps {
    contextMenuRef: React.RefObject<HTMLDivElement | null>,
    peekerRef: React.RefObject<HTMLDivElement | null>
}

interface PeekerState {
    show: boolean
    selectedNode?: any
    selectedLink?: any
    data?: any
}

export interface ShowHideOptions {
    expanded: boolean
    explained: boolean
    type: "node" | "edge"
    edgePeeked?: boolean
    nodePeeked?: boolean
    peekerLabel?: string
    peekerSnippet?: string
}

const DEBUG = false;
function GraphOverlay({ contextMenuRef, peekerRef }: GraphOverlayProps, ref: any) {
    
    const {
        graphDimensions, 
        handleNodeExpand, 
        handleNodeExplain, 
        handleNodePeek, 
        handleEdgePeek,
        updateNodes,
        updateEdges
    } = useContext(GraphContext);

    const [busy, setBusy] = useState(false);

    // Context menu states
    const [nodeContextVisible, setNodeContextVisible] = useState(false);
    const [selectedType, setSelectedType] = useState<"node" | "edge">("node");
    const [expanded, setExpanded] = useState(false);
    const [explained, setExplained] = useState(false);
    const [nodePeeked, setNodePeeked] = useState(false);
    const [edgePeeked, setEdgePeeked] = useState(false);

    const [peekSnippet, setPeekSnippet] = useState<string>("");
    const [peekerState, setPeekerState] = useState<PeekerState>({show: false});

    useImperativeHandle(ref, () => {
        return {
            show(options: ShowHideOptions) {
                setNodeContextVisible(true);
                setSelectedType(options.type);
                setExpanded(options.expanded);
                setExplained(options.explained);
                setEdgePeeked(options.edgePeeked || false);
                setNodePeeked(options.nodePeeked || false);
                if (options.nodePeeked || options.edgePeeked) {
                    setPeekSnippet(options.peekerSnippet || "");
                    setPeekerState((state) => ({ ...state, show: true, data: { topic: options.peekerLabel } }));
                }
            },
            hide() {
                setNodeContextVisible(false);
            },
        }
    })

    async function nodePeek(payload: NodePeekDTO) {
        const response = await neoFetchClient('/graph/node/peek', {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': GenAIModel.GPT4o
            },
        });

        const reader = response.body?.getReader();

        if (reader) {
            reader.closed.then(async () => {
                // publish back the updated node
                console.log("READER CLOSED!");
                PubSub.publish('setGraphBusy', false);
            });

            let payload_cache = "";
            await directStreamParser(reader, (payload) => {
                payload_cache += payload;
                setPeekSnippet(updateGraphState('peekSnippet', payload_cache));
            });
        } else {
            throw new Error("No stream reader");
        }
    }

    async function edgePeek(payload: EdgePeekDTO) {
        const response = await neoFetchClient('/graph/edge/peek', {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': GenAIModel.GPT4o
            },
        });

        const reader = response.body?.getReader();

        if (reader) {
            reader.closed.then(async () => {
                // publish back the updated node
                console.log("READER CLOSED!");
                PubSub.publish('setGraphBusy', false);
            });

            let payload_cache = "";
            await directStreamParser(reader, (payload) => {
                payload_cache += payload;
                setPeekSnippet(updateGraphState('peekSnippet', payload_cache));
            });
        } else {
            throw new Error("No stream reader");
        }
    }

    // Event subscriptions
    useEffect(() => {

        const graphBusyUnsubscribe = PubSub.subscribe('setGraphBusy', (busy) => {
            setBusy(busy);
        });

        const globalBlurUnsubscribe = PubSub.subscribe('globalBlur', () => {
            console.log('caught global blur');
            setValue("");
            setPeekerState(state => ({...state, show: false, data: {}, selectedNode: null}));
        });
        
        return () => {
            graphBusyUnsubscribe();
            globalBlurUnsubscribe();
        }
    }, []);

    function callNodeExpand(event: MouseEvent) {
        setNodeContextVisible(false);
        setPeekerState((state => ({...state, show: false, data: {}, selectedNode: null})));
        handleNodeExpand(event);
        setBusy(true);
    }

    function callNodeExplain(event: MouseEvent) {
        setNodeContextVisible(false);
        handleNodeExplain(event);
        setBusy(true);
    }

    function callNodePeek(event: MouseEvent) {
        setNodeContextVisible(false);
        setPeekSnippet(updateGraphState('peekSnippet', ""));
        const { nodePeekPayload, selectedNode } = handleNodePeek(event);
        setPeekerState((state) => ({ ...state, show: true, data: nodePeekPayload, selectedNode: selectedNode }));  
        nodePeek(nodePeekPayload)
            .then(() => {
                if (Object.hasOwn(selectedNode, "data")) {
                    selectedNode.data["peeked"] = true;
                    selectedNode.data["peekedSnippet"] = getGraphState().peekSnippet;
                    addToNodesToBeUpdatedCache(selectedNode);
                    updateNodes();
                }
            }).catch((error) => {
                console.error('Error during node peek:', error);
            });
    }

    function callEdgePeek(event: MouseEvent) {
        setNodeContextVisible(false);
        setPeekSnippet(updateGraphState('peekSnippet', ""));
        const { edgePeekTitle, edgePeekPayload, selectedLink } = handleEdgePeek(event);
        setPeekerState((state) => ({ ...state, show: true, data: {...edgePeekPayload, topic: edgePeekTitle}, selectedLink: selectedLink }));
        edgePeek(edgePeekPayload)
            .then(() => {
                if (Object.hasOwn(selectedLink, "data")) {
                    selectedLink.data["peeked"] = true;
                    selectedLink.data["peekedSnippet"] = getGraphState().peekSnippet;
                    addToEdgesToBeUpdatedCache(selectedLink);
                    updateEdges();
                }
            }).catch((error) => {
                console.error('Error during edge peek:', error);
            });
    }

    const [value, setValue] = useState("");
    
    return <>
        <div id='overlay' style={{width: graphDimensions.width!, height: graphDimensions.height!}} className="absolute pointer-events-none z-10 overflow-hidden">
            {
                getGraphState().initializing &&
                <>
                    <div className="absolute w-full h-full z-10">
                        <DotsAnimation bgColor="#1717178B" dotColor="#D54A6B" lineColor="#686868" opacity={0.7}/>
                    </div>
                    <div className="h-full w-full absolute backdrop-blur-2xl"></div>
                </>
            }
            <AnimatePresence>
                {
                    nodeContextVisible && selectedType == 'node' &&
                    <div ref={contextMenuRef} className='w-fit h-fit absolute flex flex-col gap-1'>
                        {
                            !expanded && 
                            <motion.div 
                                initial={{opacity: 0}} 
                                animate={{opacity: 1, translateX: "56px" }} 
                                exit={{opacity: 0, translateX: "-30px"}} 
                                onClick={callNodeExpand} title='Expand' className='flex items-center gap-1 px-2 pointer-events-auto p-[2px] w-fit h-fit cursor-pointer rounded-full text-sm text-white bg-slate-800 hover:bg-slate-700'>
                                    <PlusIcon className='text-white' size={18} />
                                    <span>Expand</span>
                            </motion.div>
                        }
                        {
                            !explained &&
                            <motion.div 
                                transition={{delay: !expanded ? 0.05 : 0}}
                                initial={{opacity: 0}} 
                                animate={{opacity: 1, translateX: "56px"}} 
                                exit={{opacity: 0, translateX: "-30px"}}
                                onClick={callNodeExplain}
                                title="Explain" className='flex items-center gap-1 px-2 pointer-events-auto p-[2px] w-fit h-fit cursor-pointer rounded-full text-sm text-white bg-slate-800 hover:bg-slate-700'>
                                    <Eye className='text-white' size={18} />
                                    <span>Explain</span>
                            </motion.div>
                        }
                        {
                            !nodePeeked &&
                            <motion.div 
                                transition={{delay: !explained ? 0.10 : 0}}
                                initial={{opacity: 0}} 
                                animate={{opacity: 1, translateX: "56px" }} 
                                exit={{opacity: 0, translateX: "-30px"}} 
                                onClick={callNodePeek} title='Peek' className='flex items-center gap-1 px-2 pointer-events-auto p-[2px] w-fit h-fit cursor-pointer rounded-full text-sm text-white bg-slate-800 hover:bg-slate-700'>
                                    <CircleHelp className='text-white' size={18} />
                                    <span>Peek</span>
                            </motion.div>
                        }
                    </div>
                }
                {
                    nodeContextVisible && selectedType == 'edge' &&
                    <div ref={contextMenuRef} className='w-fit h-fit absolute flex flex-col gap-1'>
                        {
                            !edgePeeked &&
                            <motion.div 
                                initial={{opacity: 0}} 
                                animate={{opacity: 1, translateX: "56px" }} 
                                exit={{opacity: 0, translateX: "-30px"}} 
                                onClick={callEdgePeek} title='Peek' className='flex items-center gap-1 px-2 pointer-events-auto p-[2px] w-fit h-fit cursor-pointer rounded-full text-sm text-white bg-slate-800 hover:bg-slate-700'>
                                    <CircleHelp className='text-white' size={18} />
                                    <span>Peek</span>
                            </motion.div>
                        }
                    </div>
                }
            </AnimatePresence>
            {
                busy &&
                <div className="absolute bottom-0 right-0 px-2.5 py-1 mb-2 mr-2 text-sm font-semibold flex items-center gap-x-1">
                    <Spinner color="#FF6E6E" size={16} />
                    <span className="animate-gradient bg-size-up bg-[linear-gradient(to_right,#444547,#e0e7ff,#444547)] bg-clip-text text-transparent">Busy</span>
                </div>
            }
            {
                peekerState.show &&
                <div ref={peekerRef} className="absolute w-[500px] bg-white dark:bg-slate-700 px-4 py-4 rounded-md shadow-lg dark:shadow-[#101010] border border-slate-200 dark:border-slate-500 z-50">
                    {
                        peekSnippet != "" ?
                        <>
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-300">{peekerState.data.topic}</p>
                            <p className="mt-1 text-xs text-slate-800 dark:text-slate-300">{peekSnippet}</p>
                        </> : <div className="flex justify-center"><Spinner color="#FF6E6E" size={16} /></div>
                    } 
                </div>
            }
        </div>
    </>
}

export default forwardRef<any, GraphOverlayProps>(GraphOverlay);