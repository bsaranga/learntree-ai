'use client'
import PrompterFactory from "@/app/[[...slug]]/PrompterFactory";
import GenAIModel from "@/enums/genAIModels";
import { nodeExplainEvent, setActiveTopicEvent, setGraphBusyEvent } from "@/events/customEvents";
import { createCustomEvent, publishEvent, subscribe } from "@/events/PubSub";
import { neoFetchClient } from "@/helpers/clientUtils";
import { explanationParser, explanationType } from "@/parsers/explanationParser";
import { useEffect, useState } from "react";

export default function InfoPanel() {
    const [activeTopic, setActiveTopic] = useState<string | null>(null);
    const [citationMap, setCitationMap] = useState<object | null>(null);
    const [explanation, setExplanation] = useState<any[]>([]);

    // subscriptions
    useEffect(() => {
        const activeTopicSub = subscribe(setActiveTopicEvent, (event: CustomEvent<string>) => {
            setActiveTopic(event.detail);
        });

        const explainSub = subscribe(nodeExplainEvent, (event: CustomEvent<object>) => {
            const { topic, field } = event.detail as any;
            setActiveTopic(topic);
            streamExplanation(topic, field).then((done) => {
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

    async function streamExplanation(topic: string, field: string) {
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
        });

        const reader = response.body?.getReader();

        if (reader) {
            await explanationParser(reader, explanationReducer);
        }

        await reader?.cancel();
        reader?.releaseLock();

        return true;
    }

    function explanationReducer(payload: any, type: explanationType) {
        if (type === 'citation_map') {
            console.log('CITATION MAP');
            setCitationMap(payload);
        }

        if (type === 'explanation') {
            console.log(payload.explanation);
            setExplanation(payload.explanation);
        }
    }

    return <div className="h-full flex flex-col">
        <div className="flex pl-4 pt-2 pr-2 pb-2">
            <div className="mt-2.5">
                {
                    activeTopic &&
                    <div className="text-2xl font-black">{activeTopic}</div>
                }
            </div>
        </div>
        <div className="flex flex-col flex-1 pl-4 pt-2 pr-2 pb-2">
            {
                explanation &&
                <div id="explanation-block" className="flex flex-col gap-2 text-sm">
                    {
                        explanation.map((ex, index) => {
                            console.log(citationMap)
                            return <div key={index}>
                                {ex.passage}
                                {
                                    ex.citation_id &&
                                    <a href={(citationMap as any)['citation_map'][ex.citation_id]['url']} key={index} className="inline-flex align-sub ml-1 text-xs w-fit gap-1 rounded-sm bg-slate-200 px-1 py-0.5">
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