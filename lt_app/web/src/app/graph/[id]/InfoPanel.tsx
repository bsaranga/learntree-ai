'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import GraphExplanation from "./GraphExplanation"
import GraphChat from "./GraphChat"
import { useEffect, useLayoutEffect, useState } from "react"
import pubSub from "@/events/ModuleScopedPubSub";
import { getGraphState, updateGraphState } from "@/state/graphState"
import { useLTStore } from "@/state/provider"

const TabStates = {
    chat: "chat",
    explanation: "explanation"
}

export type TabState = keyof typeof TabStates;

export default function InfoPanel() {

    const { lastExplainedNode } = useLTStore(state => state);
    const [tabState, setTabState] = useState<TabState>("chat");

    // Subscriptions
    useEffect(() => {
        const unsubscribe = pubSub.subscribe('changeTab', (tab) => {
            setTabState(tab);
        });

        return () => {
            unsubscribe();
        }
    }, []);

    useLayoutEffect(() => {
        const chatContainer = document.getElementById("chat_container");
        chatContainer?.scroll({
            top: chatContainer.scrollHeight,
            behavior: "smooth"
        });
    }, []);

    function handleTabChange(value: string) {
        setTabState(value as TabState);
        
        if (value === TabStates.explanation) {
            if (lastExplainedNode) {
                pubSub.publish('triggerNodeSelection', lastExplainedNode);
            }
        }
    }

    console.log(`Last explained node: ${lastExplainedNode?.id}`);

    return (
        <Tabs value={tabState} onValueChange={handleTabChange} className="w-full h-screen overflow-hidden">
            <div className="w-full flex justify-center py-2">
                <TabsList>
                    <TabsTrigger value={TabStates.chat}>Chat</TabsTrigger>
                    <TabsTrigger disabled={lastExplainedNode == null} value={TabStates.explanation}>Explanation</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent id="chat_container" className="overflow-y-scroll" value={TabStates.chat}>
                <GraphChat />
            </TabsContent>
            <TabsContent className="overflow-y-scroll" value={TabStates.explanation}>
                <GraphExplanation/>
            </TabsContent>
        </Tabs>
    )
}