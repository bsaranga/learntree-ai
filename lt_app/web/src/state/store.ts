import { INode } from '@/interfaces/graph';
import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

type NavMode = 'create' | 'read' | 'noload';
type State = {
    pageTitle: string;
    clientId: string | null;
    webSocketConnection: WebSocket | null;
    navMode: NavMode;
    cmapMetadata: {id: string, name: string, field: string} | null;
    startingPrompt: string;
    lastExplainedNode: INode | null;
}

type Actions = {
    setPageTitle: (title: string) => void;
    setClientId: (clientId: string) => void;
    setWebSocketConnection: (webSocketConnection: WebSocket | null) => void;
    setNavMode: (mode: NavMode) => void;
    setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => void;
    setStartingPrompt: (prompt: string) => void;
    setLastExplainedNode: (lastExplainedNode: INode | null) => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    pageTitle: "LearnTree AI",
    clientId: null,
    webSocketConnection: null,
    navMode: 'read',
    cmapMetadata: null,
    startingPrompt: "",
    lastExplainedNode: null
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setPageTitle: (title: string) => set((state) => ({ ...state, pageTitle: title })),
            setClientId: (clientId: string) => set((state) => ({ ...state, clientId })),
            setWebSocketConnection: (webSocketConnection: WebSocket | null) => set((state) => ({ ...state, webSocketConnection })),
            setNavMode: (mode: 'create' | 'read') => set((state) => ({ ...state, navMode: mode })),
            setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => set((state) => ({ ...state, cmapMetadata })),
            setStartingPrompt: (prompt: string) => set((state) => ({ ...state, startingPrompt: prompt })),
            setLastExplainedNode: (lastExplainedNode: INode | null) => set((state) => ({...state, lastExplainedNode }))
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };