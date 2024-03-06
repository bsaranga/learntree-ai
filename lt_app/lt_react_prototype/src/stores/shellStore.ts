import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface ShellStoreState {
    graphIsSaving: boolean,
    graphChangeIteration: number,
    workingAreaWidth: number,
    workingAreaHeight: number,
}

interface ShellStoreAction {
    clearGraphChangeIteration: () => void;
    incrementGraphChangeIteration: () => void;
    setGraphIsSaving: (isSaving: boolean) => void;
    setWorkingAreaSize: (width: number, height: number) => void;
}

const useShellStore = create(devtools<ShellStoreState & ShellStoreAction>((set) => ({
    graphIsSaving: false,
    graphChangeIteration: 0,
    workingAreaWidth: 0,
    workingAreaHeight: 0,
    clearGraphChangeIteration: () => set({ graphChangeIteration: 0 }),
    setGraphIsSaving: (isSaving: boolean) => set({ graphIsSaving: isSaving }),
    incrementGraphChangeIteration: () => set((state) => ({ graphChangeIteration: state.graphChangeIteration + 1 })),
    setWorkingAreaSize: (width: number, height: number) => set({ workingAreaWidth: width, workingAreaHeight: height }),
}), {
    name: "shellStore"
}))
  
export default useShellStore;