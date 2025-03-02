'use client'
import PrompterFactory from "@/app/[[...slug]]/PrompterFactory";
import GenAIModel from "@/enums/genAIModels";
import { nodeExplainEvent, setActiveTopicEvent, setGraphBusyEvent } from "@/events/customEvents";
import { createCustomEvent, publishEvent, subscribe } from "@/events/PubSub";
import { neoFetchClient } from "@/helpers/clientUtils";
import { explanationParser, explanationType } from "@/parsers/explanationParser";
import { GlobeIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function InfoPanel() {
    const [activeTopic, setActiveTopic] = useState<string | null>(null);
    const [citationMap, setCitationMap] = useState<object | null>(null);
    const [explanation, setExplanation] = useState<any[]>([]);
    const [searchingWeb, setSearchingWeb] = useState<boolean>(false);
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
                setSearchingWeb(true);
    
                if (cancellationTokens.length > 0) {
                    cancellationTokens.forEach((controller) => controller.abort());
                }
    
                cancellationTokens.push(new AbortController());
                const controller = cancellationTokens[cancellationTokens.length - 1];
    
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
    
                controller.signal.addEventListener('abort', () => {
                    reader?.closed.then((done) => {
                        console.log('Reader closed', done);
                        reader?.cancel().then((cancelled) => {
                            console.log('Reader cancelled', cancelled);
                            reader?.releaseLock();
                        });
                    })
                });
    
                if (reader) {
                    setSearchingWeb(false);
                    await explanationParser(reader, explanationReducer);
                }

                await reader?.cancel();
                reader?.releaseLock();

                return true;
    
            } catch (error) {
                console.log('Error fetching explanation', error);
                setSearchingWeb(false);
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
                    console.log('publisign event');
                    publishEvent(createCustomEvent(setGraphBusyEvent, false));
                }
            });
        });
        
        return () => {
            console.log('InfoPanel unmounted');
            activeTopicSub.unsubscribe();
            explainSub.unsubscribe();
        }
    }, []);

    return <div className="h-full flex flex-col justify-around px-4">
        <div className="flex pl-4 pt-2 pr-2 pb-2">
            <div className="mt-2.5">
                {
                    activeTopic &&
                    <div className="text-2xl font-black">{activeTopic}</div>
                }
            </div>
        </div>
        {
            searchingWeb &&
            <div className="ml-4 w-fit flex items-center gap-2">
                <GlobeIcon size={18} className="text-slate-700"/>
                <div className="text-sm animate-pulse text-slate-700">Searching the web...</div>
            </div>
        }
        <div className="flex flex-col flex-1 pl-4 pt-2 pr-2 max-h-[815px] overflow-y-scroll">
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