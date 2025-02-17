interface INode {
    id: string,
    name: string,
    data: any,
    [others: string]: any
}

interface IEdge {
    id: string,
    source: any,
    target: any,
    data: any,
    [others: string]: any
}

export type {
    INode,
    IEdge
}