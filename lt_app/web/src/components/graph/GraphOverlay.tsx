'use client'

import { PlusIcon } from "lucide-react"
import { MouseEvent, useEffect, useState } from "react"
import Spinner from "../elements/Spinner"
import { subscribe } from "@/events/PubSub"
import { setGraphBusyEvent } from "@/events/customEvents"

interface GraphOverlayProps {
    dim: { width: any | null, height: any | null }
    hoveringElementRef: React.RefObject<HTMLDivElement>
    handleNodeExpand: (event: MouseEvent) => void
}

export default function GraphOverlay({ dim, hoveringElementRef, handleNodeExpand }: GraphOverlayProps) {
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const subscriber = subscribe(setGraphBusyEvent, (event: CustomEvent<boolean>) => {
            setBusy(event.detail);
        });
        
        return () => {
            console.log('Graph Overlay unmounted');
            subscriber.unsubscribe();
        }
    }, []);
    
    return <>
        <div id='overlay' style={{width: dim.width!, height: dim.height!}} className='absolute pointer-events-none z-10 overflow-hidden'>
            <div ref={hoveringElementRef} className='w-12 h-12'>
                <div onClick={handleNodeExpand} title='Expand' className='group pointer-events-auto translate-x-[40px] translate-y-[0px] p-[2px] w-fit h-fit cursor-pointer rounded-full bg-red-400 hover:bg-[#ff5353]'>
                    <PlusIcon className='text-white' size={18} />
                </div>
            </div>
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