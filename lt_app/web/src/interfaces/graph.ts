interface INode {
    id: string,
    name: string,
    data: {
        name: string,
        incoming: number,
        outgoing: number,
        type: NodeType,
        timestamp: string,
        [key: string]: any
    },
    [others: string]: any
}

interface IEdge {
    id: string,
    source: string | INode | any,
    target: string | INode | any,
    data: any,
    [others: string]: any
}

type NodeType = 'static_root' | 'root' | 'leaf' | 'shared' | 'hub' | 'sink' | any;

export type {
    INode,
    IEdge,
    NodeType
}