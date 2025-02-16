import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

type NodeType = 'leaf' | 'shared' | 'hub' | 'sink' | undefined;

type Node = {
    id: string,
    name: string,
    data: {
        incoming?: number,
        outgoing?: number,
    },
    type?: NodeType,
    x?: number,
    y?: number,
    color?: string,
    fontStyle?: string,
}

type Edge = {
    id: string,
    source: string,
    target: string,
    color?: string,
}

type Metadata = {
    title: string,
    field: string,
    description: string,
}

type State = {
    startingPrompt: string,
    graph: {
        rootNode: Node,
        metadata: Metadata,
        nodes: Node[],
        edges: Edge[],
    }
}

type Actions = {
    setStartingPrompt: (prompt: string) => void,
    setGraph: (graph: State['graph']) => void,
    addMetadata: (metadata: Metadata) => void,
    addRootNode: (node: Node) => void,
    addNode: (node: Node) => void,
    addEdge: (edge: Edge) => void,
    setNodeData: (nodeId: string, data: any) => void
}

type LearnTreeStore = State & Actions;

const useStore = create<LearnTreeStore>()(
    devtools((set) => ({
        selectedPrompt: '',
        graph: {
            rootNode: null,
            metadata: {
                title: '',
                field: '',
                description: '',
            },
            nodes: [],
            edges: [],
        },
        setStartingPrompt: (prompt) => set((state) => ({ ...state, startingPrompt: prompt }), undefined, { type: 'setStartingPrompt' }),
        setGraph: (graph) => set({ graph }),
        addMetadata: (metadata) => set((state) => ({
            graph: {
                ...state.graph,
                metadata,
            }
        }), undefined, { type: 'setMetadata' }),
        addRootNode: (rootNode) => set((state) => ({
            graph: {
                ...state.graph,
                rootNode: rootNode,
                nodes: [...state.graph.nodes, rootNode],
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
        setNodeData: (nodeId: string, data: any) => set((state) => {
            const nodes = state.graph.nodes.map((node) => {
                if (node.id === nodeId) {
                    return {
                        ...node,
                        data: {
                            ...node.data,
                            ...data,
                        }
                    }
                }
                return node;
            });
            return {
                graph: {
                    ...state.graph,
                    nodes,
                }
            }
        })
    }))
);

export default useStore;
export type { NodeType, Node, Edge, Metadata };