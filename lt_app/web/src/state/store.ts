import { devtools } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

type State = {
    navMode: 'create' | 'read';
    cmapMetadata: {id: string, name: string, field: string} | null;
    startingPrompt: string;
}

type Actions = {
    setNavMode: (mode: 'create' | 'read') => void;
    setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => void;
    setStartingPrompt: (prompt: string) => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    navMode: 'read',
    cmapMetadata: null,
    startingPrompt: "",
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setNavMode: (mode: 'create' | 'read') => set({ navMode: mode }),
            setCmapMetadata: (cmapMetadata: {id: string, name: string, field: string}) => set({ cmapMetadata }),
            setStartingPrompt: (prompt: string) => set({ startingPrompt: prompt })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };