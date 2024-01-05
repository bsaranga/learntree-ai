interface NodeShape {
    id: string,
    outgoing: number,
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