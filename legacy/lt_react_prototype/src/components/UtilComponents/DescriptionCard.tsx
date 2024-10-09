import { useLayoutEffect, useRef, useState } from "react";
import { autoCapitalizePhrase } from "../../utilities";
import { ArrowLongRightIcon, ArrowUturnRightIcon } from "@heroicons/react/24/outline";
import Spinner from "./Spinner";

export default function DescriptionCard({ source, target, description, toggleVisibility }: { source: string, target: string, description: string, toggleVisibility: () => void }) {

    const titleRef = useRef<HTMLDivElement | null>(null);
    const [wrapped, setWrapped] = useState(false);

    const closeHandler = () => {
        toggleVisibility();
    }

    useLayoutEffect(() => {
        if (titleRef.current && titleRef.current?.clientHeight > 18) {
            setWrapped(true);
        }
        else {
            setWrapped(false);
        }
    }, [])

    return (
        <div className='bg-slate-100 bg-opacity-50 backdrop-blur-md ring-1 ring-white shadow-md w-[450px] py-3 px-3 rounded-[5px] relative hover:bg-white hover:bg-opacity-70 transition-colors'>
            <button onClick={closeHandler} className="absolute top-2 right-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
            </button>
            <div className="ml-1 mr-4 my-3 flex flex-col gap-1 select-none">
                <div ref={titleRef} className="flex gap-x-2 font-semibold mb-2 flex-wrap">
                    <span>{ autoCapitalizePhrase(source) }</span>
                    {
                        target != '' &&
                        <>
                            <span className="w-5">{ wrapped ? <ArrowUturnRightIcon className="rotate-[90deg]" /> : <ArrowLongRightIcon/> }</span>
                            <span>{autoCapitalizePhrase(target)}</span>
                        </>
                    }
                </div>
                { description == "" ? <div className="self-center"><Spinner size="small"/></div> : description }
            </div>
        </div>
    )
}