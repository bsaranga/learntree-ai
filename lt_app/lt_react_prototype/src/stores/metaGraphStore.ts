import { create } from "zustand";
import { devtools } from 'zustand/middleware'

interface INodeDefinition {
    id: string;
    definition: string;
}

interface ILinkDefinition {
    source: string;
    target: string;
    definition: string;
}

interface IMetaGraphState {
    nodeDefinitions: INodeDefinition[];
    linkDefinitions: ILinkDefinition[];
}

interface IMetaGraphActions {
    addNodeDefinition: (id: string, description: string) => void;
    addLinkDefinition: (source: string, target: string, description: string) => void;
}

interface IMetaGraphSelector {
    getNodeDefinition: (id: string) => INodeDefinition | null;
    getAllNodeDefinitions: () => INodeDefinition[];

    getLinkDefinition: (source: string, target: string) => ILinkDefinition | null;
    getLinkDefinitions: () => ILinkDefinition[];
}

function addOrUpdateNodeDefinition(id: string, definition: string, state: IMetaGraphState): Partial<IMetaGraphState> {
    if (state.nodeDefinitions.filter(nd => nd.id === id).length > 0) {
        const _nodeDef = [...state.nodeDefinitions]
        _nodeDef.find(n => n.id === id)!.definition = definition;
        return { nodeDefinitions: _nodeDef };
    } else return { nodeDefinitions: [...state.nodeDefinitions, { id: id, definition: definition }]}
}

function addOrUpdateLinkDefinition(source: string, target: string, definition: string, state: IMetaGraphState): Partial<IMetaGraphState> {
    if (state.linkDefinitions.filter(l => l.source === source && l.target === target).length > 0) {
        const _linkDef = [...state.linkDefinitions]
        _linkDef.find(l => l.source === source && l.target === target)!.definition = definition;
        return { linkDefinitions: _linkDef };
    } else return { linkDefinitions: [...state.linkDefinitions, { source: source, target: target, definition: definition }]}
}

const useMetaGraphStore = create(devtools<IMetaGraphState & IMetaGraphActions>((set) => ({
    nodeDefinitions: [],
    addNodeDefinition: (id: string, description: string) => set(state => addOrUpdateNodeDefinition(id, description, state)),
    linkDefinitions: [],
    addLinkDefinition: (source: string, target: string, description: string) => set(state => addOrUpdateLinkDefinition(source, target, description, state))
}), 
{ name: "meta_graph_store" }))

function useMetaGraphSelector(): IMetaGraphSelector {
    const _state = useMetaGraphStore.getState();
    const nodeDefinitions = _state.nodeDefinitions;
    const linkDefinitions = _state.linkDefinitions;

    return {
        getNodeDefinition: (id: string) => {
            const selected = nodeDefinitions.find(n => n.id === id);
            return selected == null ? null : { id: selected.id, definition: selected.definition };
        },
        getAllNodeDefinitions: () => nodeDefinitions,

        getLinkDefinition: (source: string, target: string): ILinkDefinition | null => {
            const selected = linkDefinitions.find(l => l.source === source && l.target === target);
            return selected == null ? null : { source: selected.source, target: selected.target, definition: selected.definition };
        },
        getLinkDefinitions: () => linkDefinitions,
    }
}
  
export default useMetaGraphStore;
export { useMetaGraphSelector }