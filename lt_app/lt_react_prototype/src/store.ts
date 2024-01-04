import { create } from 'zustand'
import { GraphShape } from './types/GraphTypes';

interface IState {
    topic: string,
    field: string,
    graphVisible: boolean,
    graphShape: GraphShape,
    setTopic: (topic: string) => void,
    setField: (field: string) => void,
    clearAll: () => void,
    setGraphVisibility: (visibility: boolean) => void,
    setGraphShape: (graphShape: GraphShape) => void,
}

const useStore = create<IState>((set) => ({
  topic: "atoms",
  field: "physics",
  graphVisible: false,
  graphShape: { width: 0, height: 0 },
  setTopic: (topic) => set({ topic: topic }),
  setField: (field) => set({ field: field }),
  clearAll: () => set({ topic: '', field: '' }),
  setGraphVisibility: (visibility) => set({ graphVisible: visibility }),
  setGraphShape: (graphShape) => set({ graphShape: graphShape }),
}))

export default useStore;