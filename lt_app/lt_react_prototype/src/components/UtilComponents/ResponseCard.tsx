import { Dispatch, ReactElement, useEffect, useRef } from "react";
import LtGlyph from "./LtGlyph";
import { QuestionMarkCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { RemoveChatEntry } from "../../modules/Chat/services/ChatService";
import { publishEvent } from "../../events/PubSub";
import { reloadHistoryEvent } from "../../modules/Chat/sub_components/ConceptMapHistory";

export default function ResponseCard({ id, systemMessageGuid, response, userQuestion, busy, lastCard, hovered, hoverStateFn, children }: { id: string, systemMessageGuid: string | null, response: string | ReactElement, userQuestion: boolean, busy: boolean, lastCard: boolean, hovered: boolean, hoverStateFn: Dispatch<React.SetStateAction<string | null>>, children?: any | any[] }) {

    const itemRef = useRef<HTMLDivElement | null>(null);
    
    useEffect(() => {
        if (itemRef.current && lastCard) {
            itemRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, []);

    // Display prompt box to confirm deletion
    function handleDeleteChatEntry() {
        console.log('deleting chat entry...')
        
        if (systemMessageGuid == null) throw new Error('systemMessageGuid is null');

        RemoveChatEntry({ userMessageGuid: id, systemMessageGuid: systemMessageGuid }).then(resp => {
            console.log(resp);
            publishEvent(reloadHistoryEvent);
        })
    }

    return (
        <div ref={itemRef} className={`${hovered ? 'ring-2 ring-red-300' : ''} transition-all bg-white shadow-md pl-7 py-6 rounded-md flex items-center gap-6 mb-4 border-[1.5px] border-slate-100`}>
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
            { userQuestion && <XMarkIcon 
                onClick={handleDeleteChatEntry} 
                onPointerEnter={() => hoverStateFn(id)} 
                onPointerLeave={() => hoverStateFn(null)}
                width={20} 
                className="mr-6 hover:text-red-500 hover:cursor-pointer"/> }
        </div>
    )
}