'use client'

import { GraphPrompter } from "@/components/prompters/GraphPrompter"
import { useLTStore } from "@/state/provider";
import { useEffect, useState } from "react";

type ChatType = "user" | "bot";
type ChatMessage = {
    type: ChatType;
    message: string;
};

export default function GraphChat() {
    const { startingPrompt } = useLTStore((state) => state);
    const [chatState, setChatState] = useState<ChatMessage[]>([]);

    useEffect(() => {
        setChatState([{ type: "user", message: startingPrompt }]);
    }, [startingPrompt]);

    return (
    <div className="flex flex-col h-[calc(100%-5px)] px-6">
        <div className="flex-1">
            {
                chatState.map((chat, index) => (
                <div key={index} className={`my-2 flex ${chat.type === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`px-4 py-2 rounded-lg text-sm ${chat.type === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-black"}`}>
                        {chat.message}
                    </div>
                </div>
            ))}
        </div>
        <div className="sticky bottom-0 bg-white pb-4 mt-6 flex items-center">
            <GraphPrompter />
        </div>
    </div>)
}