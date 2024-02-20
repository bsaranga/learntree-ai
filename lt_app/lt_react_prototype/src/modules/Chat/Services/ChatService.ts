import ChatEntryDTO, { ChatEntryDeleteDTO, ChatHistoryDTO } from "../../../types/ChatRequest";

async function PostChatEntry(chatEntry: ChatEntryDTO): Promise<number> {
    const response = await fetch('/api/chat', {
        body: JSON.stringify(chatEntry),
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    return response.status;
}

async function GetChatHistory(): Promise<ChatHistoryDTO[]> {
    const chatHistoriesResponse = await fetch(`/api/chat`);
    const chatHistoriesJson: ChatHistoryDTO[] = await chatHistoriesResponse.json();

    return chatHistoriesJson;
}

async function RemoveChatEntry(deleteDto: ChatEntryDeleteDTO): Promise<boolean> {
    const chatEntryDeleteResponse = await fetch('/api/chat', {
        method: 'DELETE',
        body: JSON.stringify(deleteDto),
        headers: {
            'Content-Type': 'application/json'
        }
    });

    return chatEntryDeleteResponse.json();
}

async function ClearChatHistory(): Promise<boolean> {
    const clearChatHistoryResponse = await fetch('/api/chat/clear', {
        method: 'DELETE'
    });

    return clearChatHistoryResponse.json();
}

export { GetChatHistory, PostChatEntry, RemoveChatEntry, ClearChatHistory }