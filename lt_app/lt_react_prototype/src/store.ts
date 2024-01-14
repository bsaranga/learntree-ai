import { create } from 'zustand'
import { GraphShape } from './types/GraphTypes';

interface IState {
    // Fields
    topic: string,
    field: string,
    setTopic: (topic: string) => void,
    setField: (field: string) => void,
    clearAll: () => void,

    // Graph
    graphBusy: boolean,
    graphVisible: boolean,
    graphShape: GraphShape,
    setGraphBusyState: (busy: boolean) => void,
    setGraphVisibility: (visibility: boolean) => void,
    setGraphShape: (graphShape: GraphShape) => void,

    // ContextMenu
    ctxX: number,
    ctxY: number,
    showCtxMenu: boolean,
    toggleCtxMenu: () => void,
    setContextMenuPos: (x: number, y: number) => void,
}

const useStore = create<IState>((set) => ({
  // Fields
  topic: "atoms",
  field: "physics",
  setTopic: (topic) => set({ topic: topic }),
  setField: (field) => set({ field: field }),
  clearAll: () => set({ topic: '', field: '' }),

  // Graphs
  graphBusy: false,
  graphVisible: false,
  graphShape: { width: 0, height: 0 },
  setGraphBusyState: (busy) => set({ graphBusy: busy }),
  setGraphVisibility: (visibility) => set({ graphVisible: visibility }),
  setGraphShape: (graphShape) => set({ graphShape: graphShape }),

  // ContextMenu
  ctxX: 350,
  ctxY: 400,
  showCtxMenu: false,
  toggleCtxMenu: () => set(state => ({ showCtxMenu: !state.showCtxMenu })),
  setContextMenuPos: ((x: number, y: number) => set({ ctxX: x, ctxY: y }))
}))

export default useStore;