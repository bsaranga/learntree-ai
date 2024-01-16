import { create } from 'zustand'
import { GraphShape } from './types/GraphTypes';

interface LinkRelationship {
  linkKey: string,
  description: string,
}

interface LinkRelationshipTitle {
  source: string,
  target: string,
}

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

    // Link Relationships
    showActiveLinkDesc: boolean,
    toggleActiveLinkDescVisibility: () => void,
    setActiveLinkDescVisibility: (visibility: boolean) => void,

    linkRelationshipTitle: LinkRelationshipTitle,
    setLinkRelTitle: (source: string, target: string) => void,

    tempLinkDescription: string,
    setTempLinkDescription: (description: string) => void,

    linkRelationships: LinkRelationship[],
    setRelationship: (linkKey: string, description: string) => void,
    
    refreshDescriptionBox: () => void,

}

function refreshDescriptionBox(state: IState): Partial<IState> {
  if (state.showActiveLinkDesc) {
    return {
      showActiveLinkDesc: false,
      tempLinkDescription: '',
      linkRelationshipTitle: { source: "", target: "" },
    }
  } else return state;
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
  setContextMenuPos: ((x: number, y: number) => set({ ctxX: x, ctxY: y })),

  // Link relationships
  showActiveLinkDesc: false,
  toggleActiveLinkDescVisibility: () => set(state => ({ showActiveLinkDesc: !state.showActiveLinkDesc})),
  setActiveLinkDescVisibility: (visibility: boolean) => set({ showActiveLinkDesc: visibility }),

  linkRelationshipTitle: { source: "", target: "" },
  setLinkRelTitle: (source: string, target: string) => set({linkRelationshipTitle: {source: source, target: target}}),

  tempLinkDescription: "",
  setTempLinkDescription: (description: string) => set({ tempLinkDescription: description }),
  
  refreshDescriptionBox: () => set(state => refreshDescriptionBox(state)),
  
  linkRelationships: [],
  setRelationship: (linkKey: string, description: string) => set(state => ({linkRelationships: [...state.linkRelationships, { linkKey: linkKey, description: description }]}))
  
}))

export default useStore;