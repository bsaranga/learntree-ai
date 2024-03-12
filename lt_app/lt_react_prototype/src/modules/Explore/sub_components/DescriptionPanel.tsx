import { RefObject, useEffect } from "react";
import { ImperativePanelHandle } from "react-resizable-panels";
import { publishEvent, subscribe } from "../../../events/PubSub";
import { cancelExplanation, contextMenuActions, onContextMenuAction } from "../../../events/TypedEvents";
import useKnowledgeStore from "../../../stores/knowledgeStore";
import useStore from "../../../stores/store";
import Buttton from "../../../components/UtilComponents/Button";

export default function DescriptionPanel({ panelRef }: {panelRef: RefObject<ImperativePanelHandle>}) {

	// State
	const topic = useKnowledgeStore(state => state.topic.replace(/\b\w/g, (match) => match.toUpperCase()));
	const explanationSections = useKnowledgeStore(state => state.explanationSections);
	const isStreaming = useStore(state => state.streaming);
    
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

	useEffect(() => {
		const data: any[][] = [[]];

		explanationSections.map(section => {
			if (section.type === 'br')
				data.push([]);
			else {
				if (section.type === 'div') {
					data[data.length - 1].push(<div>{section.value}</div>);
				}
			}
		})

		console.log(data);
	}, [explanationSections])

	function handleCancelExplanation() {
		publishEvent(cancelExplanation);
		panelRef.current?.collapse();
	}
    
    return (
        <div className="pt-8 px-6 grow overflow-y-scroll">
			{ isStreaming && 
				<div className="flex justify-end">
					<Buttton onClick={handleCancelExplanation} >Cancel</Buttton>
				</div>
			}
            <div id="explanation_block" className="flex flex-col gap-2">
                <div className="text-3xl mb-6">{topic}</div>
                {
					isStreaming && explanationSections[0].value === '' ?
					<div className="text-base self-center">Loading...</div> :
					<div>No Data</div>
					/* (
						explanationSections.map((section, index) => {
							if (section.type === 'div' || section.type === 'math') {
								return <div id={`section_${index}`} key={index} className="text-base">
									{ section.type === 'div' ? section.value : section.type === 'math' ? <span>{section.value}</span> : ''}
								</div>
							} else if (section.type === 'br') {
								return <br key={index} />
							}
						})
					) */
				}
            </div>
        </div>
    )
}