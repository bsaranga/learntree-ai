interface NodeShape {
    id: string,
    name: string,
    incoming: number,
    outgoing: number,
    sharedNode: boolean,
    [props: string]: unknown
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

export type { NodeShape, LinkShape, SimpleLink, PathObject, GraphShape }