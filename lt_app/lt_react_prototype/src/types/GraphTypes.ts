interface NodeShape {
    id: string,
    [props: string]: unknown
  }
  
interface LinkShape {
    source: string | number,
    target: string | number
}

interface GraphShape {
    width: number,
    height: number,
}

export type { NodeShape, LinkShape, GraphShape }