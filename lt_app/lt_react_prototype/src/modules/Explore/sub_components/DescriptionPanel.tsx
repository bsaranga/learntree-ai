import { RefObject, useEffect, useState } from "react";
import { ImperativePanelHandle } from "react-resizable-panels";
import { publishEvent, subscribe } from "../../../events/PubSub";
import { cancelExplanation, contextMenuActions, onContextMenuAction } from "../../../events/TypedEvents";
import useKnowledgeStore from "../../../stores/knowledgeStore";
import useStore from "../../../stores/store";
import Buttton from "../../../components/UtilComponents/Button";
import MathExp from "../../../components/UtilComponents/MathExp";
import { v4 as uuidv4 } from 'uuid';
import DescriptionMessage from "./DescriptionMessage";

export default function DescriptionPanel({ panelRef }: {panelRef: RefObject<ImperativePanelHandle>}) {

	// State
	const topic = useKnowledgeStore(state => state.topic.replace(/\b\w/g, (match) => match.toUpperCase()));
	const explanationSections = useKnowledgeStore(state => state.explanationSections);
	const isStreaming = useStore(state => state.streaming);

	const [explanation, setExplanation] = useState<JSX.Element[]>([]);
    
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

		const divSections: JSX.Element[] = [];
		let currentDiv: (JSX.Element | string)[] = [];

		explanationSections.forEach(section => {
			if (section.type === 'br') {
				if (currentDiv.length > 0) {
					divSections.push(<div key={uuidv4()}>{currentDiv}</div>);
					currentDiv = [];
				}
			} else {
				if (section.type === 'div') {
					currentDiv.push(section.value);
				} else if (section.type === 'math') {
					currentDiv.push(<MathExp expression={section.value} index={uuidv4()} />);
				}
			}
		});

		if (currentDiv.length > 0) {
			divSections.push(<div key={uuidv4()}>{currentDiv}</div>);
		}

		setExplanation(divSections);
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
					!isStreaming && explanationSections[0].value === '' &&
					<DescriptionMessage message={'Researching the Web'} />
				}
                {
					isStreaming && explanationSections[0].value === '' ?
					<DescriptionMessage message={'Fetching explanation'} /> :
					<div className="flex flex-col gap-6 leading-6">{...explanation}</div>
				}
            </div>
        </div>
    )
}