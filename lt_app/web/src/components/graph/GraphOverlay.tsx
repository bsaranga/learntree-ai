'use client'

import { InfoIcon, PlusIcon } from "lucide-react"
import { forwardRef, MouseEvent, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react"
import Spinner from "../elements/Spinner"
import { subscribe } from "@/events/PubSub"
import { setGraphBusyEvent } from "@/events/customEvents"
import { polarToRectangular } from "@/helpers/graphUtils"

interface GraphOverlayProps {
    dim: { width: any | null, height: any | null }
    hoveringElementRef: React.RefObject<HTMLDivElement>
    handleNodeExpand: (event: MouseEvent) => void
}

const DEBUG = false;
function GraphOverlay({ dim, hoveringElementRef, handleNodeExpand }: GraphOverlayProps, ref: any) {
    const [busy, setBusy] = useState(false);
    const [radius, setRadius] = useState(1);
    const [factor, setFactor] = useState(2);
    const [visible, setVisible] = useState(false);

    const expandIconRef = useRef<HTMLDivElement>(null);
    const explainIconRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => {
        return {
            setNodeRadius(radius: number) {
                setRadius(radius);
            },
            multiplyRadius(factor: number) {
                setFactor(factor);
            },
            show() {
                setVisible(true);
            },
            hide() {
                setVisible(false);
            }
        }
    })

    useLayoutEffect(() => {
        if (hoveringElementRef.current) {

            let modRadius = factor * radius + 12;
            const expandIconBB = expandIconRef.current!.getBoundingClientRect();
            const [expX, expY] = polarToRectangular(modRadius, -Math.PI);
            expandIconRef.current!.style.top = `${(-expandIconBB.height / 2) + expY}px`;
            expandIconRef.current!.style.left = `${(-expandIconBB.width / 2) + expX}px`;

            const explainIconBB = explainIconRef.current!.getBoundingClientRect();
            const [explX, explY] = polarToRectangular(modRadius, -Math.PI/2);
            explainIconRef.current!.style.top = `${(-explainIconBB.height / 2) + explY}px`;
            explainIconRef.current!.style.left = `${(-explainIconBB.width / 2) + explX}px`;

            if (DEBUG) {
                console.log("%cradius: ", "color: greenyellow;", radius);
                console.log("%ck-factor: ", "color: deepskyblue;", factor);
                console.log(`%cexpandIcon: ${expX}, ${expY}`, "color: red;");
                console.log(`%cexplainIcon: ${explX}, ${explY}`, "color: fuchsia;");
            }
        }
    }, [hoveringElementRef, radius, factor, visible]);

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
            {   visible &&
                <div ref={hoveringElementRef} className='w-fit h-fit relative'>
                    <div ref={expandIconRef} onClick={handleNodeExpand} title='Expand' className='absolute pointer-events-auto p-[2px] w-fit h-fit cursor-pointer rounded-full bg-red-400 hover:bg-[#ff5353]'>
                        <PlusIcon className='text-white' size={18} />
                    </div>
                    <div ref={explainIconRef} title="Explain" className='absolute pointer-events-auto p-[2px] w-fit h-fit cursor-pointer rounded-full bg-blue-400 hover:bg-[#73bbe1]'>
                        <InfoIcon className='text-white' size={18} />
                    </div>
                </div>
            }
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