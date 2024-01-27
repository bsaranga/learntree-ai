import { ReactElement, useEffect, useRef } from "react";
import LtGlyph from "./LtGlyph";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";

export default function ResponseCard({ response, userQuestion, children }: { response: string | ReactElement, userQuestion: boolean, children?: any | any[] }) {
    const itemRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (itemRef.current) {
            itemRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    })

    return (
        <div ref={itemRef} className="bg-white shadow-md pl-7 py-6 rounded-md flex items-center gap-6 mb-4 border-[1.5px] border-slate-100">
            { userQuestion ? <QuestionMarkCircleIcon className="w-8 text-slate-300"/> : <LtGlyph color="rgb(220,220,220)" scale={0.18}/>}
            <div className="w-[750px] flex flex-col mr-8">
                <p style={{ lineHeight: 1.5 }}>{ response }</p>
                {
                    children != null &&
                    <div className="mt-2 flex flex-col gap-2">
                        { children }
                    </div>
                }
            </div>
        </div>
    )
}