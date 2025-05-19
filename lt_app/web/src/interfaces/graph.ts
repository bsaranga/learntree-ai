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

type NodeType = 'root' | 'static_root' | 'related'

export type {
    INode,
    IEdge,
    NodeType
}