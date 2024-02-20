import { ReactElement, useEffect, useRef } from "react";
import LtGlyph from "./LtGlyph";
import { QuestionMarkCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";

export default function ResponseCard({ response, userQuestion, busy, lastCard, children }: { response: string | ReactElement, userQuestion: boolean, busy: boolean, lastCard: boolean, children?: any | any[] }) {

    const itemRef = useRef<HTMLDivElement | null>(null);
    
    useEffect(() => {
        if (itemRef.current && lastCard) {
            itemRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // To be implemented
    function handleDeleteChatEntry() {
        console.log('deleting chat entry...')
    }

    return (
        <div ref={itemRef} className="bg-white shadow-md pl-7 py-6 rounded-md flex items-center gap-6 mb-4 border-[1.5px] border-slate-100">
            { userQuestion ? <QuestionMarkCircleIcon className="w-8 text-gray-400"/> : <LtGlyph isBusy={busy} color="rgb(160,160,160)" scale={0.18}/> }
            <div className="w-[750px] flex flex-col mr-8">
                <div style={{ lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ response }</div>
                {
                    children != null &&
                    <div className="mt-6 flex flex-wrap gap-2">
                        { children }
                    </div>
                }
            </div>
            { userQuestion && <XMarkIcon onClick={handleDeleteChatEntry} width={20} className="mr-6 hover:text-red-500 hover:cursor-pointer"/> }
        </div>
    )
}