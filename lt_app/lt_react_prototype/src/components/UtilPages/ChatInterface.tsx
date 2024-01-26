import { useEffect, useState } from "react";
import ConceptMapLink from "../UtilComponents/ConceptMapLink";
import Prompter from "../UtilComponents/Prompter";
import ResponseCard from "../UtilComponents/ResponseCard";
import { subscribe } from "../../events/PubSub";
import { getConceptMaps } from "../../modules/Explore/Services/LLMCalls";
import { TopicFieldPair } from "../../types/LLMResponses";

export default function ChatInterface() {

    const defaultResponse = <>
    LearnTree is all about exploring knowledge with the use of <strong>concept maps</strong>. 
    Concept maps are quite similar to mind maps but they are laid out differently.
    Concepts are represented as nodes on an interactive graph.
    Links are made between related nodes with descriptions about their relationship.
    </>

    const disclaimer = <>
    LearnTree is an experimental product. While we take good measures to ensure the quality of the content
    by grounding the information against web resources, we cannot guarantee its accuracy. The application works
     best for exploring academic fields of study, it may not perform well for news and current events.
    </>

    const [conceptMaps, setConceptMaps] = useState<TopicFieldPair[]>([]);

    useEffect(() => {
        const explorSubscriber = subscribe('explore', ({detail}) => {
            console.log(detail.prompt);
            getConceptMaps(detail.prompt, setConceptMaps);
        });

        return () => {
            explorSubscriber.unsubscribe();
        }
    })

    return (
    <>
        <div className="h-screen flex flex-col justify-end items-center">
            <div className="flex flex-col justify-end overflow-y-scroll rounded-md h-[85%] w-[750px] px-6 pb-4">
                <ResponseCard userQuestion={false} response={defaultResponse} />
                <ResponseCard userQuestion={true} response="What is the Big Bang?"/>
                <ResponseCard userQuestion={false} response="Here are some concept maps that you can explore...">
                    {
                        conceptMaps.map(({topic, field}, i) => <ConceptMapLink key={i} topic={topic} field={field}/>)
                    }
                </ResponseCard>
            </div>
            <div className="mb-8 flex flex-col items-center">
                <Prompter/>
                <div className="w-[900px] text-sm px-12 mt-4 text-slate-400 text-center">{disclaimer}</div>
            </div>
        </div>
    </>)
}