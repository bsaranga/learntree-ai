interface NodeShape {
    id: string,
    name: string,
    incoming: number,
    outgoing: number,
    sharedNode: boolean,
    [props: string]: unknown
}

interface NodeAttributes {
    id: string,
    [key: string]: any,
}

interface LinkAttributes {
    source: string,
    target: string,
    [key: string]: any,
}

interface SimpleLink {
    source: string,
    target: string
}

interface PathObject { 
    pathNodes: string[][], 
    links: SimpleLink[][] 
}
  
interface LinkShape {
    source: string | number | any,
    target: string | number | any,
    crossLink: boolean,
    [props: string]: unknown
}

interface GraphShape {
    width: number,
    height: number,
}

interface Point {
    x: number,
    y: number,
}

interface BoundingBox {
    x1: number,
    y1: number,
    x2: number,
    y2: number,
}

interface GraphData {
    nodes: NodeShape[],
    edges: LinkShape[],
    nodeAttr: NodeAttributes[],
    linkAttr: LinkAttributes[]
}

export type { NodeShape, NodeAttributes, LinkAttributes, LinkShape, SimpleLink, PathObject, GraphShape, Point, BoundingBox, GraphData }