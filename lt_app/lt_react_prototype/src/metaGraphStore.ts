import { create } from "zustand";

interface INodeDefinition {
    id: string;
    definition: string;
}

interface IMetaGraphState {
    nodeDefinitions: INodeDefinition[];
}

interface IMetaGraphActions {
    addNodeDefinition: (id: string, description: string) => void;
}

interface IMetaGraphSelector {
    getNodeDefinition: (id: string) => INodeDefinition | null;
    getAllNodeDefinitions: () => INodeDefinition[];
}

function addOrUpdateNodeDefinition(id: string, definition: string, state: IMetaGraphState): Partial<IMetaGraphState> {
    if (state.nodeDefinitions.filter(nd => nd.id === id).length > 0) {
        const _nodeDef = [...state.nodeDefinitions]
        _nodeDef.find(n => n.id === id)!.definition = definition;
        return { nodeDefinitions: _nodeDef };
    } else return { nodeDefinitions: [...state.nodeDefinitions, { id: id, definition: definition }]}
}

const useMetaGraphStore = create<IMetaGraphState & IMetaGraphActions>((set) => ({
    nodeDefinitions: [],
    addNodeDefinition: (id: string, description: string) => set(state => addOrUpdateNodeDefinition(id, description, state)),
}))

function useMetaGraphSelector(): IMetaGraphSelector {
    const nodeDefinitions = useMetaGraphStore(state => state.nodeDefinitions);

    return {
        getNodeDefinition: (id: string) => {
            const selected = nodeDefinitions.find(n => n.id === id);
            return selected == null ? null : { id: selected.id, definition: selected.definition };
        },
        getAllNodeDefinitions: () => nodeDefinitions
    }
}
  
export default useMetaGraphStore;
export { useMetaGraphSelector }