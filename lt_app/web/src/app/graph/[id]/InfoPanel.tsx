'use client'
import PrompterFactory from "@/app/[[...slug]]/PrompterFactory";
import { nodeExplainEvent, setActiveTopicEvent } from "@/events/customEvents";
import { subscribe } from "@/events/PubSub";
import { useEffect, useState } from "react";

export default function InfoPanel() {
    const [activeTopic, setActiveTopic] = useState<string | null>(null);

    // subscriptions
    useEffect(() => {
        const activeTopicSub = subscribe(setActiveTopicEvent, (event: CustomEvent<string>) => {
            setActiveTopic(event.detail);
        });

        const explainSub = subscribe(nodeExplainEvent, (event: CustomEvent<string>) => {
            console.log('CAUGHT EXPLAIN EVENT');
        });
        
        return () => {
            console.log('InfoPanel unmounted');
            activeTopicSub.unsubscribe();
            explainSub.unsubscribe();
        }
    }, []);

    useEffect(() => {
        console.log("LOAD ACTIVE TOPIC EXPLANATION...");
    }, [activeTopic]);

    return <div className="h-full flex flex-col">
        <div className="flex pl-4 pt-2 pr-2 pb-2">
            <div className="mt-2.5">
                {
                    activeTopic &&
                    <div className="text-2xl font-black">{activeTopic}</div>
                }
            </div>
        </div>
        <div className="flex flex-1 pl-4 pt-2 pr-2 pb-2">
            <div className="text-sm">Lorem ipsum dolor sit amet consectetur adipisicing elit. Debitis unde sunt, id quod iusto vel. Cum libero placeat quod, minima quidem nisi reiciendis, consectetur nemo explicabo quo eveniet qui maiores.</div>
        </div>
        <div className="mx-4 mb-5 mt-2">
            <PrompterFactory location="graph" />
        </div>
    </div>
}