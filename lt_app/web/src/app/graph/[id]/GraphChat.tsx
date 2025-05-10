'use client'

import { GraphPrompter } from "@/components/prompters/GraphPrompter"
import { ChatInitDTO } from "@/dtos/request/chatinit";
import GenAIModel from "@/enums/genAIModels";
import { neoFetchClient } from "@/helpers/clientUtils";
import directStreamParser from "@/parsers/directParser";
import { getGraphState } from "@/state/graphState";
import { useLTStore } from "@/state/provider";
import { useEffect, useState } from "react";
import Markdown, { ExtraProps } from "react-markdown";
import PubSub from "@/events/ModuleScopedPubSub";

const debug = true;

type ChatType = "user" | "bot";

type ChatMessage = {
    type: ChatType;
    message: string;
};

function ChatMessage({ type, message }: ChatMessage) {
        
    function handleLinkClick(event: React.MouseEvent<HTMLAnchorElement>) {
        event.preventDefault();
        PubSub.publish('nodeLinkClick', event.currentTarget.innerText);
    }

    if (type === "user") {
        return <div className="my-2 flex justify-end">
            <div className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">{message}</div>
        </div>
    } else {
        return <div className="my-2 flex justify-start">
            <div className="px-4 py-2 bg-gray-200 text-black rounded-lg text-sm">
            <div className="text-sm flex flex-col gap-2"><Markdown components={{
                li: ({node, ...props}: ExtraProps) => {
                    return <li {...props} className="list-decimal list-outside mb-2 ml-6" />
                },
                a: ({node, ...props}: ExtraProps) => {
                    return <a {...props} onClick={handleLinkClick} className="text-[#4171a8] hover:underline" />
                },
            }}>{message}</Markdown></div>
            </div>
        </div>
    }
}

export default function GraphChat() {
    const { startingPrompt, cmapMetadata } = useLTStore((state) => state);
    const [chatState, setChatState] = useState<ChatMessage[]>([]);

    useEffect(() => {
        setChatState([{ type: "user", message: startingPrompt }]);
    }, [startingPrompt]);

    async function handleChatInitiate() {

        // Get immediate neighbors of the root node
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

        const response = await neoFetchClient(`/chat/${cmapMetadata?.id}/init`, {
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

            const currentChatIndex = chatState.length;
            const currentChatMessage: ChatMessage = {
                type: "bot",
                message: ""
            };

            await directStreamParser(reader, (payload: string) => {
                currentChatMessage.message += payload;
                setChatState(state => {
                    const newState = [...state];
                    newState[currentChatIndex] = currentChatMessage;
                    return newState;
                });
            });
        } else {
            throw new Error("No stream reader");
        }
    }

    return (
    <div className="flex flex-col h-[calc(100%-5px)] px-6">
        <div className="flex-1">
            {
                chatState.map((chat, index) => (
                    <ChatMessage key={index} type={chat.type} message={chat.message} />
                ))
            }
        </div>
        {debug && <button onClick={handleChatInitiate} className="px-4 py-2 bg-[#4171a8] text-white rounded hover:bg-blue-600">
            chat debug
        </button>}
        <div className="sticky bottom-0 bg-white pb-4 mt-6 flex items-center">
            <GraphPrompter />
        </div>
    </div>)
}