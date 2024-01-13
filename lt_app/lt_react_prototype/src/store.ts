import { create } from 'zustand'
import { GraphShape } from './types/GraphTypes';
import Graph from 'graphology';

interface IState {
    topic: string,
    field: string,
    graphBusy: boolean,
    graphVisible: boolean,
    graphShape: GraphShape,
    graphData: Graph,
    setTopic: (topic: string) => void,
    setField: (field: string) => void,
    clearAll: () => void,
    setGraphData: (graphData: Graph) => void,
    setGraphBusyState: (busy: boolean) => void,
    setGraphVisibility: (visibility: boolean) => void,
    setGraphShape: (graphShape: GraphShape) => void,
}

const useStore = create<IState>((set) => ({
  topic: "atoms",
  field: "physics",
  graphBusy: false,
  graphVisible: false,
  graphShape: { width: 0, height: 0 },
  graphData: new Graph(),
  setTopic: (topic) => set({ topic: topic }),
  setField: (field) => set({ field: field }),
  clearAll: () => set({ topic: '', field: '' }),
  setGraphData: (graphData: Graph) => set({ graphData }),
  setGraphBusyState: (busy) => set({ graphBusy: busy }),
  setGraphVisibility: (visibility) => set({ graphVisible: visibility }),
  setGraphShape: (graphShape) => set({ graphShape: graphShape }),
}))

export default useStore;