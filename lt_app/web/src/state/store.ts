import { create } from 'zustand';

type NodeType = 'leaf' | 'shared' | 'hub' | 'sink' | undefined;

type Node = {
    id: string,
    name: string,
    incoming: number,
    outgoing: number,
    type: NodeType,
    x: number,
    y: number,
    color: string,
    fontStyle: string,
}

type Edge = {
    id: string,
    source: string,
    target: string,
    color: string,
}

type Metadata = {
    title: string,
    field: string,
    description: string,
}

type State = {
    graph: {
        metadata: Metadata,
        nodes: Node[],
        edges: Edge[],
    }
}

type Actions = {
    setGraph: (graph: State['graph']) => void,
    addMetadata: (metadata: Metadata) => void,
    addNode: (node: Node) => void,
    addEdge: (edge: Edge) => void,
}

const useStore = create<State & Actions>((set) => ({
    graph: {
        metadata: {
            title: '',
            field: '',
            description: '',
        },
        nodes: [],
        edges: [],
    },
    setGraph: (graph) => set({ graph }),
    addMetadata: (metadata) => set((state) => ({
        graph: {
            ...state.graph,
            metadata,
        }
    })),
    addNode: (node) => set((state) => ({
        graph: {
            ...state.graph,
            nodes: [...state.graph.nodes, node],
        }
    })),
    addEdge: (edge) => set((state) => ({
        graph: {
            ...state.graph,
            edges: [...state.graph.edges, edge],
        }
    })),
}));

export default useStore;
export type { NodeType, Node, Edge, Metadata };