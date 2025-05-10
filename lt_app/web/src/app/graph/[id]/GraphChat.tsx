'use client'

import { GraphPrompter } from "@/components/prompters/GraphPrompter"
import { ChatInitDTO } from "@/dtos/request/chatinit";
import GenAIModel from "@/enums/genAIModels";
import { neoFetchClient } from "@/helpers/clientUtils";
import directStreamParser from "@/parsers/directParser";
import { getGraphState } from "@/state/graphState";
import { useLTStore } from "@/state/provider";
import { useEffect, useState } from "react";

type ChatType = "user" | "bot";
type ChatMessage = {
    type: ChatType;
    message: string;
};
const debug = true;
export default function GraphChat() {
    const { startingPrompt } = useLTStore((state) => state);
    const [chatState, setChatState] = useState<ChatMessage[]>([]);
    const [response, setResponse] = useState<string>("");

    useEffect(() => {
        setChatState([{ type: "user", message: startingPrompt }]);
    }, [startingPrompt]);

    async function handleChatInitiate() {
        console.log("handleChatInitiate");
        const {graphologyInstance} = getGraphState();
        const rootNode = graphologyInstance?.findNode((node) => graphologyInstance?.getNodeAttributes(node)["is_root"]);
        const neighbors = graphologyInstance?.neighbors(rootNode);

        const chatInitPayload: ChatInitDTO = {
            prompt: startingPrompt,
            initial_cmap: {
                rootNode: graphologyInstance?.getNodeAttribute(rootNode, "name"),
                childNodes: neighbors?.map(node => graphologyInstance?.getNodeAttribute(node, "name")) as string[],
            }
        }

        const response = await neoFetchClient('/chat/9fsdfio/init', {
            method: 'POST',
            body: JSON.stringify(chatInitPayload),
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': GenAIModel.GPT4o
            },
        });

        const reader = response.body?.getReader();

        if (reader) {
            reader.closed.then(async () => {
                // publish back the updated node
                console.log("READER CLOSED!");
            });

            await directStreamParser(reader, (payload: string) => {
                setResponse(state => state + payload);
            });
        } else {
            throw new Error("No stream reader");
        }
    }

    console.log('rendered graph chat');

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
        <div className="text-xs">{response}</div>
        {debug && <button onClick={handleChatInitiate} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            chat debug
        </button>}
        <div className="sticky bottom-0 bg-white pb-4 mt-6 flex items-center">
            <GraphPrompter />
        </div>
    </div>)
}