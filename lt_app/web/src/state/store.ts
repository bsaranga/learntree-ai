import { createStore } from 'zustand/vanilla';
import { devtools } from 'zustand/middleware';

type State = {
    startingPrompt?: string;
}

type Actions = {
    setStartingPrompt: (prompt: string) => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    startingPrompt: "",
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setStartingPrompt: (prompt: string) => set({ startingPrompt: prompt })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };