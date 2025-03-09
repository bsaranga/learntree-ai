'use client'

import { Eye, InfoIcon, PlusIcon } from "lucide-react"
import { forwardRef, MouseEvent, useEffect, useImperativeHandle, useState } from "react"
import Spinner from "../elements/Spinner"
import { createCustomEvent, ISubscriber, publishEvent, subscribe } from "@/events/PubSub"
import { globalBlurEvent, nodeSearchBeginEvent, setGraphBusyEvent, zoomToNodeEvent } from "@/events/customEvents"
import { AnimatePresence, motion } from "motion/react"

interface GraphOverlayProps {
    dim: { width: any | null, height: any | null }
    hoveringElementRef: React.RefObject<HTMLDivElement>
    handleNodeExpand: (event: MouseEvent) => void,
    handleNodeExplain: (event: MouseEvent) => void
}

export interface ShowHideOptions {
    expanded: boolean
    explained: boolean
}

export interface NodeSearchItem {
    id: string
    name: string
}

const DEBUG = false;
function GraphOverlay({ dim, hoveringElementRef, handleNodeExpand, handleNodeExplain }: GraphOverlayProps, ref: any) {
    const [busy, setBusy] = useState(false);
    const [zoomFactor, __setZoomFactor] = useState(2);
    const [nodeContextVisible, setNodeContextVisible] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [explained, setExplained] = useState(false);

    const [lookupNode, setLookupNode] = useState('');
    const [nodeList, setNodeList] = useState<NodeSearchItem[]>([]);
    const [nodeListVisible, setNodeListVisible] = useState(false);

    useImperativeHandle(ref, () => {
        return {
            setZoomFactor(factor: number) {
                __setZoomFactor(factor);
            },
            show(options: ShowHideOptions) {
                setNodeContextVisible(true);
                setExpanded(options.expanded);
                setExplained(options.explained);
            },
            hide() {
                setNodeContextVisible(false);
            },
            setNodeList(list: NodeSearchItem[]) {
                setNodeList(list);
            }
        }
    })

    useEffect(() => {
        const allSubscribers: ISubscriber[] = [];
        
        allSubscribers.push(
            subscribe(setGraphBusyEvent, (event: CustomEvent<boolean>) => {
                setBusy(event.detail);
            })
        );

        allSubscribers.push(
            subscribe(globalBlurEvent, () => {
                console.log('caught global blur');
                setNodeListVisible(false);
            })
        );
        
        return () => {
            allSubscribers.forEach(subscriber => subscriber.unsubscribe());
        }
    }, []);

    function callNodeExpand(event: MouseEvent) {
        setNodeContextVisible(false);
        handleNodeExpand(event);
    }

    function callNodeExplain(event: MouseEvent) {
        setNodeContextVisible(false);
        handleNodeExplain(event);
        setBusy(true);
    }

    function handleNodeFocus(nodeSearchItem: NodeSearchItem) {
        setLookupNode(nodeSearchItem.name);
        setNodeListVisible(false);
        publishEvent(createCustomEvent(zoomToNodeEvent, nodeSearchItem));
    }
    
    return <>
        <div id='overlay' style={{width: dim.width!, height: dim.height!}} className='absolute pointer-events-none z-10 overflow-hidden'>
            <div className="mt-8 mr-4 flex justify-end pointer-events-auto">
                <div>
                    <input
                        onFocus={() => {
                            publishEvent(createCustomEvent(nodeSearchBeginEvent, {}));
                            setNodeListVisible(true);
                        }}
                        onChange={(e) => setLookupNode(e.target.value)}
                        type="text"
                        value={lookupNode}
                        placeholder="Lookup a node" 
                        className="px-3 py-1 w-64 text-sm rounded-sm bg-white border border-gray-300 transition-all focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    {
                        nodeListVisible &&
                        <div className="w-64 max-h-50 px-2 overflow-y-scroll bg-white rounded-b-sm border border-gray-300">
                            {
                                nodeList
                                    .filter(node => node.name.toLowerCase().includes(lookupNode.toLowerCase()))
                                    .map((node, index) => {
                                        return (
                                            <div onClick={() => handleNodeFocus(node)} key={index} className="flex items-center gap-1 px-2 py-1 text-sm text-gray-800 hover:bg-gray-100 cursor-pointer">
                                                <span>{node.name}</span>
                                            </div>
                                        )
                                    })
                            }
                        </div>
                    }
                </div>
            </div>
            <AnimatePresence>
                {
                    nodeContextVisible &&
                    <div ref={hoveringElementRef} className='w-fit h-fit relative flex flex-col gap-1'>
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
                    </div>
                }
            </AnimatePresence>
            {
                busy &&
                <div className="absolute bottom-0 right-0 px-2.5 py-1 mb-2 mr-2 text-sm font-semibold flex items-center gap-x-1">
                    <Spinner color="#FF6E6E" size={16} />
                    <span className="text-slate-800">Busy</span>
                </div>
            }
        </div>
    </>
}

export default forwardRef<any, GraphOverlayProps>(GraphOverlay);