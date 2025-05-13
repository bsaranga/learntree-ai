import { INode } from '@/interfaces/graph';
import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

type State = {
    navMode: 'create' | 'read';
    cmapMetadata: {id: string, name: string, field: string} | null;
    startingPrompt: string;
    lastExplainedNode: INode | null;
}

type Actions = {
    setNavMode: (mode: 'create' | 'read') => void;
    setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => void;
    setStartingPrompt: (prompt: string) => void;
    setLastExplainedNode: (lastExplainedNode: INode | null) => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    navMode: 'read',
    cmapMetadata: null,
    startingPrompt: "",
    lastExplainedNode: null
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setNavMode: (mode: 'create' | 'read') => set({ navMode: mode }),
            setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => set({ cmapMetadata }),
            setStartingPrompt: (prompt: string) => set({ startingPrompt: prompt }),
            setLastExplainedNode: (lastExplainedNode: INode | null) => set({ lastExplainedNode })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };