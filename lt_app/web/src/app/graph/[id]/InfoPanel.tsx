'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import GraphExplanation from "./GraphExplanation"
import GraphChat from "./GraphChat"
import { useLayoutEffect } from "react"
import { getGraphState, updateGraphState } from "@/state/graphState"
import { getFunction } from "@/events/functionStore"

const TabStates = {
    "chat": "chat",
    "explanation": "explanation",
}

export default function InfoPanel() {

    useLayoutEffect(() => {
        const chatContainer = document.getElementById("chat_container");
        chatContainer?.scroll({
            top: chatContainer.scrollHeight,
            behavior: "smooth"
        });
    }, []);

    function handleTabChange(value: string) {
        if (value === 'explanation') {
            
        }
    }

    return (
        <Tabs defaultValue={TabStates.chat} onValueChange={handleTabChange} className="w-full h-screen overflow-hidden">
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