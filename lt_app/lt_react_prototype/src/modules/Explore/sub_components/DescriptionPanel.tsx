import { RefObject, useEffect } from "react";
import { ImperativePanelHandle } from "react-resizable-panels";
import { subscribe } from "../../../events/PubSub";
import { contextMenuActions, onContextMenuAction } from "../../../events/TypedEvents";

export default function DescriptionPanel({ panelRef }: {panelRef: RefObject<ImperativePanelHandle>}) {
    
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
        <div className="pt-8 px-6 border-2 border-red-400 grow overflow-y-scroll">
            <div id="explanation_block" className="flex flex-col gap-4">
                <div className="text-3xl">Australopithecus</div>
                <div className="text-base">Australopithecus is a genus of extinct hominins that lived approximately 4.4 to 1.4 million years ago during the Pliocene and Pleistocene epochs. The name Australopithecus, which means "southern ape," reflects the initial discovery of these fossils in South Africa. However, subsequent findings have expanded their known range to various sites in eastern, north-central, and southern Africa.</div>
            </div>
        </div>
    )
}