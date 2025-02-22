interface INode {
    id: string,
    name: string,
    data: any,
    [others: string]: any
}

interface IEdge {
    id: string,
    source: string | INode | any,
    target: string | INode | any,
    data: any,
    [others: string]: any
}

export type {
    INode,
    IEdge
}