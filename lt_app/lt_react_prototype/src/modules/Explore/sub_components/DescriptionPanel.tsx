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
        <div>Description area...</div>
    )
}