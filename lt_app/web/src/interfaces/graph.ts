interface INode {
    id: string,
    name: string,
    data: any,
    [others: string]: any
}

interface IEdge {
    id: string,
    source: string,
    target: string,
    data: any,
    [others: string]: any
}

export type {
    INode,
    IEdge
}