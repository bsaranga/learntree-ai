import ChatEntryDTO, { ChatHistoryDTO } from "../../../types/ChatRequest";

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

async function GetChatHistory(userId: string): Promise<ChatHistoryDTO[]> {
    const chatHistoriesResponse = await fetch(`/api/chat?userId=${userId}`);
    const chatHistoriesJson: ChatHistoryDTO[] = await chatHistoriesResponse.json();

    return chatHistoriesJson;
}

export { GetChatHistory, PostChatEntry }