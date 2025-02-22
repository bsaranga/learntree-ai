import { createStore } from 'zustand/vanilla';
import { devtools } from 'zustand/middleware';

type State = {
    activeTopic?: string;
    startingPrompt?: string;
}

type Actions = {
    setActiveTopic: (topic: string) => void;
    setStartingPrompt: (prompt: string) => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    activeTopic: undefined
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setActiveTopic: (topic: string) => set({ activeTopic: topic }),
            setStartingPrompt: (prompt: string) => set({ startingPrompt: prompt })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };