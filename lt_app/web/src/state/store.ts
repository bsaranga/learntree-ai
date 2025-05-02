import { createStore } from 'zustand/vanilla';
import { devtools } from 'zustand/middleware';

type State = {
    navMode: 'create' | 'read';
    startingPrompt?: string;
}

type Actions = {
    setStartingPrompt: (prompt: string) => void;
    setNavMode: (mode: 'create' | 'read') => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    navMode: 'read',
    startingPrompt: "",
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setStartingPrompt: (prompt: string) => set({ startingPrompt: prompt }),
            setNavMode: (mode: 'create' | 'read') => set({ navMode: mode })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };