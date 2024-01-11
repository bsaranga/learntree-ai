interface NodeShape {
    id: string,
    incoming: number,
    outgoing: number,
    sharedNode: boolean,
    [props: string]: unknown
  }
  
interface LinkShape {
    source: NodeShape | string | number,
    target: NodeShape | string | number,
    [props: string]: unknown
}

interface GraphShape {
    width: number,
    height: number,
}

export type { NodeShape, LinkShape, GraphShape }