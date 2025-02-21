import { createStore } from 'zustand/vanilla';
import { devtools } from 'zustand/middleware';

type State = {
    activeTopic?: string;
}

type Actions = {
    setActiveTopic: (topic: string) => void;
}

type LearnTreeStore = State & Actions;

const initialState: State = {
    activeTopic: undefined
}

export const createLTStore = (initState: State = initialState) => {
    return createStore<LearnTreeStore>()(
        devtools((set) => ({
            initState,
            setActiveTopic: (topic: string) => set({ activeTopic: topic })
        }))
    );
}

export default createLTStore;
export type { LearnTreeStore };