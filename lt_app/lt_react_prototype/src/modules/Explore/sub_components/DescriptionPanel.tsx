import { RefObject, useEffect, useState } from "react";
import { ImperativePanelHandle } from "react-resizable-panels";
import { publishEvent, subscribe } from "../../../events/PubSub";
import { cancelExplanation, contextMenuActions, doneExplanation, onContextMenuAction } from "../../../events/TypedEvents";
import useKnowledgeStore from "../../../stores/knowledgeStore";
import useStore from "../../../stores/store";
import Buttton from "../../../components/UtilComponents/Button";
import MathExp from "../../../components/UtilComponents/MathExp";
import { v4 as uuidv4 } from 'uuid';
import DescriptionMessage from "./DescriptionMessage";
import { Search, WebSearchResultDTO } from "../../../services/webSearchService";

export default function DescriptionPanel({ panelRef }: {panelRef: RefObject<ImperativePanelHandle>}) {

	// State
	const topic = useKnowledgeStore(state => state.topic.replace(/\b\w/g, (match) => match.toUpperCase()));
	const explanationSections = useKnowledgeStore(state => state.explanationSections);
	const isStreaming = useStore(state => state.streaming);

	const [explanation, setExplanation] = useState<JSX.Element[]>([]);
	const [isDoneExplanation, setDoneExplanation] = useState<boolean>(false);
	const [webSearchResults, setWebSearchResults] = useState<WebSearchResultDTO[]>([]);
    
    useEffect(() => {
		// Subscriptions
		const contextMenuActionSub = subscribe(onContextMenuAction, ({ detail }: { detail: contextMenuActions }) => {
			if (detail === 'explain') {
				console.log('generating expl...')
				setWebSearchResults([]);
				panelRef.current?.expand();
			}
		})

		const doneExplanationSub = subscribe(doneExplanation.type, () => {
			setDoneExplanation(true);
		})

		return () => {
			contextMenuActionSub.unsubscribe();
			doneExplanationSub.unsubscribe();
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

	useEffect(() => {
		if (isDoneExplanation) {
			Search(topic).then(searchResults => {
				setWebSearchResults(searchResults);
			})
		}
	}, [isDoneExplanation, topic])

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
			{
				(!isStreaming && webSearchResults.length > 0) &&
				<>
					<div className="font-semibold mt-8 mb-4">References</div>
					<div className="flex flex-col gap-3">
						{
							webSearchResults.map((result, index) => {
								return <div key={index} className="bg-blue-50 py-4 px-3 rounded-md shadow-sm border-2 border-blue-100 hover:border-blue-400 hover:bg-blue-100">
									<div className="text-sm text-slate-800">{result.title}</div>
									<a href={result.url} className="text-xs text-blue-500 visited:text-purple-800">{result.url}</a>
								</div>
							})
						}
					</div>
				</>
			}
        </div>
    )
}