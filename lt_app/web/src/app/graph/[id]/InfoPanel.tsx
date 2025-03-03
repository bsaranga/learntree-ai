'use client'
import PrompterFactory from "@/app/[[...slug]]/PrompterFactory";
import GenAIModel from "@/enums/genAIModels";
import { nodeExplainEvent, setActiveTopicEvent, setGraphBusyEvent } from "@/events/customEvents";
import { createCustomEvent, publishEvent, subscribe } from "@/events/PubSub";
import { neoFetchClient } from "@/helpers/clientUtils";
import { explanationParser, explanationType } from "@/parsers/explanationParser";
import { GlobeIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export default function InfoPanel() {
    
    const messages = useMemo(() => {
        return [
            null,
            {
                icon: <GlobeIcon size={18} className="text-slate-700"/>,
                text: 'Searching the web...'
            },
            {
                icon: <GlobeIcon size={18} className="text-slate-700"/>,
                text: 'Citing sources...'
            },
            {
                icon: <GlobeIcon size={18} className="text-slate-700"/>,
                text: 'Generating explanation...'
            }
        ]
    }, []);

    const [activeTopic, setActiveTopic] = useState<string | null>(null);
    const [citationMap, setCitationMap] = useState<object | null>(null);
    const [explanation, setExplanation] = useState<any[]>([]);
    const [statusMessage, setStatusMessage] = useState<{icon: JSX.Element, text: string}|null>(messages[0]);
    const cancellationTokens = useRef<AbortController[]>([]);

    // subscriptions
    useEffect(() => {
        
        function explanationReducer(payload: any, type: explanationType) {
            if (type === 'citation_map') {
                setCitationMap(payload);
            }
    
            if (type === 'explanation') {
                setExplanation(payload.explanation);
            }
        }

        async function streamExplanation(topic: string, field: string, cancellationTokens: any[] = []) {

            try {
                setStatusMessage(messages[1]);
    
                if (cancellationTokens.length > 0) {
                    cancellationTokens.forEach((controller) => controller.abort());
                }
    
                cancellationTokens.push(new AbortController());
                const controller: AbortController = cancellationTokens[cancellationTokens.length - 1];
    
                const response = await neoFetchClient('/inf/test', {
                    body: JSON.stringify({
                        "field_of_study": field,
                        "topic": topic
                    }),
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'GenAIModel': GenAIModel.GPT4o,
                    },
                    signal: controller.signal
                });
    
                const reader = response.body?.getReader();
    
                if (reader) {
                    setStatusMessage(messages[2]);
                    const { done } = await explanationParser(reader, explanationReducer);
                    if (done) {
                        reader.releaseLock();
                    }
                }

                controller.abort();
                cancellationTokens = [];

                return true;
    
            } catch (error: any) {
                if (error.name === 'AbortError') {
                    console.log('Fetch aborted');
                } else {
                    console.log('Error fetching explanation', error);
                    setStatusMessage(messages[0]);
                }
            }
        }

        const activeTopicSub = subscribe(setActiveTopicEvent, (event: CustomEvent<string>) => {
            setActiveTopic(event.detail);
        });

        const explainSub = subscribe(nodeExplainEvent, (event: CustomEvent<object>) => {
            const { topic, field } = event.detail as any;
            setActiveTopic(topic);
            setExplanation([]);
            setCitationMap(null);

            streamExplanation(topic, field, cancellationTokens.current).then((done) => {
                if (done) {
                    setStatusMessage(messages[0]);
                    publishEvent(createCustomEvent(setGraphBusyEvent, false));
                }
            });
        });
        
        return () => {
            console.log('InfoPanel unmounted');
            activeTopicSub.unsubscribe();
            explainSub.unsubscribe();
        }
    }, [messages]);

    useEffect(() => {
        if (statusMessage != messages[3] && statusMessage != messages[0] && explanation.length > 0) {
            console.log('setting status message')
            setStatusMessage(messages[3]);
        }
    }, [explanation, messages, statusMessage]);

    return <div className="h-full flex flex-col justify-around px-4">
        <div className="flex mx-2 mt-2">
            <div className="mt-2.5">
                {
                    activeTopic &&
                    <div className="text-2xl font-black">{activeTopic}</div>
                }
            </div>
        </div>
        {
            statusMessage &&
            <div className="ml-4 my-2.5 w-fit flex items-center gap-2 bg-[#fff6f8] px-2 py-1 rounded-sm">
                {statusMessage.icon}
                <div className="text-sm animate-pulse text-slate-700">{statusMessage.text}</div>
                <button onClick={() => {
                    setStatusMessage(null);
                    cancellationTokens.current.forEach((controller) => controller.abort());
                }} className="text-slate-700 hover:text-red-500 hover:cursor-pointer">
                    <XIcon size={16} />
                </button>
            </div>
        }
        <div className="flex flex-col flex-1 mx-2 my-2 max-h-[790px] overflow-y-scroll">
            {
                explanation &&
                <div id="explanation-block" className="flex flex-col gap-2 text-sm">
                    {
                        explanation.map((ex, index) => {
                            return <div key={index}>
                                {ex.passage}
                                {
                                    ex.citation_id && citationMap &&
                                    <a target="_blank" href={(citationMap as any)['citation_map'][ex.citation_id]['url']} key={index} className="inline-flex align-sub ml-1 text-xs w-fit gap-1 rounded-sm bg-slate-200 px-1 py-0.5">
                                        <img className="w-[16px] h-[16px]" src={(citationMap as any)['citation_map'][ex.citation_id]['favicon']} />
                                        <p className="font-semibold">{(citationMap as any)['citation_map'][ex.citation_id]['source']}</p>
                                    </a>
                                }
                            </div>
                        })
                    }
                </div>
            }
        </div>
        <div className="mx-4 mb-5 mt-2">
            <PrompterFactory location="graph" />
        </div>
    </div>
}