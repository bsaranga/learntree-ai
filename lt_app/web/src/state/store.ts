import { createStore } from 'zustand/vanilla';
import { devtools } from 'zustand/middleware';

type State = {
    cmapMetadata: {id: string, name: string, field: string} | null;
    navMode: 'create' | 'read';
    startingPrompt?: string;
}

type Actions = {
    setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => void;
    setStartingPrompt: (prompt: string) => void;
    setNavMode: (mode: 'create' | 'read') => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    cmapMetadata: null,
    navMode: 'read',
    startingPrompt: "",
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => set({ cmapMetadata }),
            setNavMode: (mode: 'create' | 'read') => set({ navMode: mode }),
            setStartingPrompt: (prompt: string) => set({ startingPrompt: prompt })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };