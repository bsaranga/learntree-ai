'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import GraphExplanation from "./GraphExplanation"
import GraphChat from "./GraphChat"
import { useEffect, useLayoutEffect, useState } from "react"
import pubSub from "@/events/ModuleScopedPubSub";
import { getGraphState, updateGraphState } from "@/state/graphState"

const TabStates = {
    chat: "chat",
    explanation: "explanation"
}

export type TabState = keyof typeof TabStates;

export default function InfoPanel() {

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
            const { lastExplainedNode } = getGraphState();
            if (lastExplainedNode) {
                pubSub.publish('triggerNodeSelection', lastExplainedNode);
            }
        }
    }

    return (
        <Tabs value={tabState} onValueChange={handleTabChange} className="w-full h-screen overflow-hidden">
            <div className="w-full flex justify-center py-2">
                <TabsList>
                    <TabsTrigger value={TabStates.chat}>Chat</TabsTrigger>
                    <TabsTrigger value={TabStates.explanation}>Explanation</TabsTrigger>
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