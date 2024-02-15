import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface ShellStoreState {
    graphIsSaving: boolean,
    graphChangeIteration: number,
}

interface ShellStoreAction {
    clearGraphChangeIteration: () => void;
    incrementGraphChangeIteration: () => void;
    setGraphIsSaving: (isSaving: boolean) => void;
}

const useShellStore = create(devtools<ShellStoreState & ShellStoreAction>((set) => ({
    graphIsSaving: false,
    graphChangeIteration: 0,
    clearGraphChangeIteration: () => set({ graphChangeIteration: 0 }),
    setGraphIsSaving: (isSaving: boolean) => set({ graphIsSaving: isSaving }),
    incrementGraphChangeIteration: () => set((state) => ({ graphChangeIteration: state.graphChangeIteration + 1 })),
}), {
    name: "shellStore"
}))
  
export default useShellStore;