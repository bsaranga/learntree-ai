import { nanoId } from "@/components/lib/utils";
import { DocumentDTO } from "@/dtos/request/document";

const chatStateKey = 'lt_emphemeral_chat_state';

interface ChatState {
    cachedDocFragment: {
        doc_type?: "user_chat" | "direct_response" | "explanation";
        [key: string]: any;
    } | null;
    documents: DocumentDTO[];
}

function initializeEphemeralChatState() {
    if (!Object.hasOwn(window, chatStateKey)) {
        (window as any)[chatStateKey] = {
            cachedDocFragment: null,
            documents: [],
        } as ChatState;

        console.log('Graph state container initialized');
    }
}

function removeEphemeralChatState() {
    if (Object.hasOwn(window, chatStateKey)) {
        delete (window as any)[chatStateKey];
        console.log('Graph state container removed');
    }
}

function getEphemeralChatState(): ChatState {
    return (window as any)[chatStateKey];
}

function cacheDocFragment(key: string, fragment: any) {
    const chatState = getEphemeralChatState();
    chatState.cachedDocFragment = {
        ...chatState.cachedDocFragment,
        [key]: fragment,
    }
}

function evictDocCache() {
    const chatState = getEphemeralChatState();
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
    const chatState = getEphemeralChatState();
    chatState.documents.push(document);
    return chatState.documents;
}

function clearDocuments() {
    const chatState = getEphemeralChatState();
    chatState.documents = [];
    return chatState.documents;
}

export {
    initializeEphemeralChatState,
    removeEphemeralChatState,
    getEphemeralChatState,
    cacheDocFragment,
    evictDocCache,
    addDocument,
    clearDocuments,
}