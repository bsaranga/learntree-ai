import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { GraphShape } from '../types/GraphTypes';
import { __setApiStreamState } from '../globalState';


interface LinkRelationship {
  linkKey: string,
  description: string,
}

interface LinkRelationshipTitle {
  source: string,
  target: string,
}

interface IState {
    // General
    streaming: boolean,
    setStreaming: (isStreaming: boolean) => void,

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

    // Node Definitions
    nodeCardVisibility: boolean,
    setNodeCardVisibility: (visibility: boolean) => void,

    nodeCardTitle: string,
    setNodeCardTitle: (title: string) => void,

    nodeCardDescription: string,
    setNodeCardDescription: (description: string) => void,

    resetNodeCard: () => void,

    // Link Relationships
    linkCardVisibility: boolean,
    toggleLinkCardVisibility: () => void,
    setLinkCardVisibility: (visibility: boolean) => void,

    linkCardTitle: LinkRelationshipTitle,
    setLinkCardTitle: (source: string, target: string) => void,

    linkCardDescription: string,
    setLinkCardDescription: (description: string) => void,

    linkRelationships: LinkRelationship[],
    setRelationship: (linkKey: string, description: string) => void,
    
    resetLinkCard: () => void,

}

function resetNodeCard(state: IState): Partial<IState> {
  if (state.nodeCardVisibility) {
    return {
      nodeCardVisibility: false,
      nodeCardDescription: '',
      nodeCardTitle: "",
    }
  } else return state;
}

function resetLinkCard(state: IState): Partial<IState> {
  if (state.linkCardVisibility) {
    return {
      linkCardVisibility: false,
      linkCardDescription: '',
      linkCardTitle: { source: "", target: "" },
    }
  } else return state;
}

const useStore = create(devtools<IState>((set) => ({
  // General
  streaming: false,
  setStreaming: (isStreaming: boolean) => {
    __setApiStreamState(isStreaming);
    return set({ streaming: isStreaming })
  },

  // Fields
  topic: "atoms",
  field: "physics",
  setTopic: (topic) => set({ topic: topic }, false, { type: 'set-topic', topic }),
  setField: (field) => set({ field: field }, false, { type: 'set-field', field }),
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
  setContextMenuPos: ((x: number, y: number) => set({ ctxX: x, ctxY: y })),

  // Node definitions
  nodeCardVisibility: false,
  setNodeCardVisibility: (visibility: boolean) => set({ nodeCardVisibility: visibility }),

  nodeCardTitle: "",
  setNodeCardTitle: (title: string) => set({ nodeCardTitle: title }),

  nodeCardDescription: "",
  setNodeCardDescription: (description: string) => set({ nodeCardDescription: description }),

  resetNodeCard: () => set(state => resetNodeCard(state)),

  // Link relationships
  linkCardVisibility: false,
  toggleLinkCardVisibility: () => set(state => ({ linkCardVisibility: !state.linkCardVisibility})),
  setLinkCardVisibility: (visibility: boolean) => set({ linkCardVisibility: visibility }),

  linkCardTitle: { source: "", target: "" },
  setLinkCardTitle: (source: string, target: string) => set({linkCardTitle: {source: source, target: target}}),

  linkCardDescription: "",
  setLinkCardDescription: (description: string) => set({ linkCardDescription: description }),
  
  resetLinkCard: () => set(state => resetLinkCard(state)),
  
  linkRelationships: [],
  setRelationship: (linkKey: string, description: string) => set(state => ({linkRelationships: [...state.linkRelationships, { linkKey: linkKey, description: description }]}))
  
}), {
  name: 'main_store'
}))

export default useStore;