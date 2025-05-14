'use client'

import { GraphPrompter } from "@/components/prompters/GraphPrompter"
import { ChatInitDTO } from "@/dtos/request/chatinit";
import GenAIModel from "@/enums/genAIModels";
import { neoFetchClient } from "@/helpers/clientUtils";
import directStreamParser from "@/parsers/directParser";
import { useLTStore } from "@/state/provider";
import { useCallback, useEffect, useState } from "react";
import Markdown, { ExtraProps } from "react-markdown";
import PubSub from "@/events/ModuleScopedPubSub";
import { ChatHistoryDTO } from "@/dtos/request/chat_history";
import { set } from "react-hook-form";
import Spinner from "@/components/elements/Spinner";

const debug = true;

type ChatType = "user" | "system" | "info" | "assistant" | "error";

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
            <div className="px-4 py-2 bg-blue-500 dark:bg-[#216793] text-white rounded-lg text-sm">{message}</div>
        </div>
    } else {
        return <div className="my-2 flex justify-start">
            <div className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-black dark:text-slate-100 rounded-lg text-sm">
                {
                    message === "" ? <div className="flex justify-center items-center"><Spinner /></div> : null
                }
                <div className="text-sm flex flex-col gap-2">
                    <Markdown components={{
                        li: ({node, ...props}: ExtraProps) => {
                            return <li {...props} className="list-decimal list-outside mb-2 ml-6" />
                        },
                        a: ({node, ...props}: ExtraProps) => {
                            return <a {...props} onClick={handleLinkClick} className="text-[#4171a8] dark:text-[#63acff] hover:underline" />
                        },
                    }}>{message}</Markdown>
                </div>
            </div>
        </div>
    }
}

export default function GraphChat() {
    const { cmapMetadata, navMode, startingPrompt } = useLTStore((state) => state);
    const [chatState, setChatState] = useState<ChatMessage[]>([
        { type: "user", message: startingPrompt },
        { type: "assistant", message: "" },
    ]);

    const chatInit = useCallback(async (payload: ChatInitDTO) => {
        const response = await neoFetchClient(`/chat/${cmapMetadata?.id}/init`, {
            method: 'POST',
            body: JSON.stringify(payload),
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

            let currentChatIndex: number | null = null;
            const currentChatMessage: ChatMessage = {
                type: "assistant",
                message: "",
            };

            await directStreamParser(reader, (payload: string) => {
                currentChatMessage.message += payload;
                setChatState(state => {
                    if (currentChatIndex === null) {
                        currentChatIndex = state.length - 1;
                    }
                    const newState = [...state];
                    newState[currentChatIndex] = currentChatMessage;
                    return newState;
                });
            });
        } else {
            throw new Error("No stream reader");
        }
    }, [cmapMetadata]);

    useEffect(() => {
        
        let chatHistory: ChatMessage[] = [];
        if (navMode === "read" || navMode == undefined) {
            neoFetchClient(`/chat/${cmapMetadata?.id}/history`).then((response) => {
                if (response.status === 200) {
                    response.json().then((data: ChatHistoryDTO[]) => {
                        if (data.length > 0) {
                            chatHistory = data.map(c => ({ message: c.message, type: c.sender }));
                            setChatState(chatHistory);
                        }
                    });
                } else {
                    console.error("Error fetching chat history");
                }
            });
        }
    }, [navMode, cmapMetadata]);

    useEffect(() => {
        const unsubscribeChatInitiate = PubSub.subscribe('chatInitiate', (chat_init_payload: ChatInitDTO) => {
            chatInit(chat_init_payload);
        });
        return () => {
            unsubscribeChatInitiate();
        }
    }, [chatInit]);

    return (
    <div className="flex flex-col h-[calc(100%-5px)] px-6 bg-white dark:bg-slate-900">
        <div className="flex-1">
            {
                chatState.map((chat, index) => (
                    <ChatMessage key={index} type={chat.type} message={chat.message} />
                ))
            }
        </div>
        <div className="sticky bottom-0 bg-white pb-4 mt-6 flex items-center dark:bg-slate-900">
            <GraphPrompter />
        </div>
    </div>)
}