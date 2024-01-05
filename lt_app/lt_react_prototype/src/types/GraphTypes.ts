interface NodeShape {
    id: string,
    incoming: number,
    outgoing: number,
    sharedNode: boolean,
    [props: string]: unknown
  }
  
interface LinkShape {
    source: string | number | any,
    target: string | number | any,
    [props: string]: unknown
}

interface GraphShape {
    width: number,
    height: number,
}

export type { NodeShape, LinkShape, GraphShape }