import { MutableRefObject } from "react";
import { NodeAttributes } from "../../../types/GraphTypes";

function addNodeAttr(attr: Partial<NodeAttributes>) {
    const nodeAttr = this.nodeAttr as MutableRefObject<NodeAttributes[]>;
    const index = nodeAttr.current!.findIndex(n => n.id === attr.id);
    if (index != -1) {
        Object.keys(attr).forEach(k => {
            if (k != 'id' && attr[k] != null) {
                nodeAttr.current![index][k] = attr[k] as string;
            }
        })
    } else nodeAttr.current?.push(attr as NodeAttributes);
}

function withContext(func: (...args: any[]) => any, context: any) {
    return func.bind(context);
}

export { addNodeAttr, withContext }