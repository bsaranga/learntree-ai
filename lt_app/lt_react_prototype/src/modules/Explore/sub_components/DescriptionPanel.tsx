import { RefObject, useEffect } from "react";
import { ImperativePanelHandle } from "react-resizable-panels";
import { subscribe } from "../../../events/PubSub";
import { contextMenuActions, onContextMenuAction } from "../../../events/TypedEvents";
import useKnowledgeStore from "../../../stores/knowledgeStore";

export default function DescriptionPanel({ panelRef }: {panelRef: RefObject<ImperativePanelHandle>}) {

	// State
	const topic = useKnowledgeStore(state => state.topic);
	const explanationBuffer = useKnowledgeStore(state => state.explanationBuffer);
    
    useEffect(() => {
		// Subscriptions
		const contextMenuActionSub = subscribe(onContextMenuAction, ({ detail }: { detail: contextMenuActions }) => {
			if (detail === 'explain') {
				panelRef.current?.expand();
			}
		})

		return () => {
			contextMenuActionSub.unsubscribe();
		}
	}, [panelRef])
    
    return (
        <div className="pt-8 px-6 grow overflow-y-scroll">
            <div id="explanation_block" className="flex flex-col gap-4">
                <div className="text-3xl">{topic}</div>
                <div className="text-base whitespace-pre-wrap">{explanationBuffer}</div>
            </div>
        </div>
    )
}