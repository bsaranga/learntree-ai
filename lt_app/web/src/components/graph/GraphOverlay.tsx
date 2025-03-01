'use client'

import { Eye, InfoIcon, PlusIcon } from "lucide-react"
import { forwardRef, MouseEvent, useEffect, useImperativeHandle, useState } from "react"
import Spinner from "../elements/Spinner"
import { subscribe } from "@/events/PubSub"
import { setGraphBusyEvent } from "@/events/customEvents"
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

const DEBUG = false;
function GraphOverlay({ dim, hoveringElementRef, handleNodeExpand, handleNodeExplain }: GraphOverlayProps, ref: any) {
    const [busy, setBusy] = useState(false);
    const [zoomFactor, __setZoomFactor] = useState(2);
    const [visible, setVisible] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [explained, setExplained] = useState(false);

    useImperativeHandle(ref, () => {
        return {
            setZoomFactor(factor: number) {
                __setZoomFactor(factor);
            },
            show(options: ShowHideOptions) {
                setVisible(true);
                setExpanded(options.expanded);
                setExplained(options.explained);
            },
            hide() {
                setVisible(false);
            }
        }
    })

    useEffect(() => {
        const subscriber = subscribe(setGraphBusyEvent, (event: CustomEvent<boolean>) => {
            setBusy(event.detail);
        });
        
        return () => {
            console.log('Graph Overlay unmounted');
            subscriber.unsubscribe();
        }
    }, []);

    function callNodeExpand(event: MouseEvent) {
        setVisible(false);
        handleNodeExpand(event);
    }

    function callNodeExplain(event: MouseEvent) {
        setVisible(false);
        handleNodeExplain(event);
        setBusy(true);
    }
    
    return <>
        <div id='overlay' style={{width: dim.width!, height: dim.height!}} className='absolute pointer-events-none z-10 overflow-hidden'>
            <AnimatePresence>
                {
                    visible &&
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