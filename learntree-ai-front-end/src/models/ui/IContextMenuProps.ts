import GraphNode from "../graphModels/graphNode";

interface IContextMenuProps {
    activeNode: GraphNode
    onPointerLeave: () => void,
    visibility: boolean,
    x: number,
    y: number,
    disconnectable: (aNode: GraphNode) => boolean,
    eli5?: () => void,
    standard?: () => void,
    disconnect?: () => void,
}

export default IContextMenuProps;