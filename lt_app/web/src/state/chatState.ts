import { nanoId } from "@/components/lib/utils";
import { DocumentDTO } from "@/dtos/request/document";

let globalChatState: ChatState | null = null;

interface ChatState {
    startingPrompt: string | null;
    cachedDocFragment: {
        doc_type?: "user_chat" | "direct_response" | "explanation";
        [key: string]: any;
    } | null;
    documents: DocumentDTO[];
}

function initializeChatState() {
    globalChatState = {
        startingPrompt: null,
        cachedDocFragment: null,
        documents: [],
    }
}

function removeChatState() {
    globalChatState = null;
}

function getChatState(): ChatState {
    return globalChatState ?? {} as ChatState;
}

function cacheDocFragment(key: string, fragment: any) {
    const chatState = getChatState();
    chatState.cachedDocFragment = {
        ...chatState.cachedDocFragment,
        [key]: fragment,
    }
}

function evictDocCache() {
    const chatState = getChatState();
    if (chatState.cachedDocFragment?.doc_type == 'explanation') {
        const document: DocumentDTO = {
            document_id: nanoId(),
            node_id: chatState.cachedDocFragment.node_id,
            document_type: chatState.cachedDocFragment.doc_type,
            data: {
                citations: chatState.cachedDocFragment.citation_map,
                info_box: chatState.cachedDocFragment.infobox,
                explanation: chatState.cachedDocFragment.explanation,
            },
            timestamp: new Date().toISOString(),
        }
        addDocument(document);
        chatState.cachedDocFragment = null;
    } else if (chatState.cachedDocFragment?.doc_type == 'user_chat' || chatState.cachedDocFragment?.doc_type == 'direct_response') {
        const document: DocumentDTO = {
            document_id: nanoId(),
            node_id: chatState.cachedDocFragment.node_id,
            document_type: chatState.cachedDocFragment.doc_type,
            data: chatState.cachedDocFragment.data,
            timestamp: new Date().toISOString(),
        }
        addDocument(document);
        chatState.cachedDocFragment = null;
    }
}

function addDocument(document: DocumentDTO) {
    const chatState = getChatState();
    chatState.documents.push(document);
    return chatState.documents;
}

function clearDocuments() {
    const chatState = getChatState();
    chatState.documents = [];
    return chatState.documents;
}

function updateChatState<T extends keyof ChatState>(key: T, value: ChatState[T]) {
    const chatState = getChatState();
    chatState[key] = value;
    return value;
}

export {
    initializeChatState,
    removeChatState,
    getChatState,
    cacheDocFragment,
    evictDocCache,
    addDocument,
    clearDocuments,
    updateChatState,
}