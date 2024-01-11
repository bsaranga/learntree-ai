interface NodeShape {
    id: string,
    incoming: number,
    outgoing: number,
    sharedNode: boolean,
    [props: string]: unknown
  }
  
interface LinkShape {
    source: string | number,
    target: string | number,
    crossLink: boolean,
    [props: string]: unknown
}

interface GraphShape {
    width: number,
    height: number,
}

export type { NodeShape, LinkShape, GraphShape }