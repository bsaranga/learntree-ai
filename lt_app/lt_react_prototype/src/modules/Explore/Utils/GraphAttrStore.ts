import { MutableRefObject } from "react";
import { LinkAttributes, NodeAttributes } from "../../../types/GraphTypes";

function addNodeAttr(attr: Partial<NodeAttributes>) {
    const nodeAttr = this.nodeAttr as MutableRefObject<NodeAttributes[]>;
    const cache = this.cache as MutableRefObject<NodeAttributes[]>;
    const index = nodeAttr.current!.findIndex(n => n.id === attr.id);
    if (index != -1) {
        Object.keys(attr).forEach(k => {
            if (k != 'id' && attr[k] != null) {
                nodeAttr.current![index][k] = attr[k];
                cache.current![index][k] = attr[k];
            }
        })
    } else {
        nodeAttr.current?.push(attr as NodeAttributes);
        cache.current?.push(attr as NodeAttributes);
    }
}

function addLinkAttr(attr: Partial<LinkAttributes>) {
    const linkAttr = this.linkAttr as MutableRefObject<LinkAttributes[]>;
    const cache = this.cache as MutableRefObject<LinkAttributes[]>;
    const index = linkAttr.current!.findIndex(l => l.source === attr.source && l.target === attr.target);
    if (index != -1) {
        Object.keys(attr).forEach(k => {
            if ((k != 'source' && k != 'target') && attr[k] != null) {
                linkAttr.current![index][k] = attr[k];
                cache.current![index][k] = attr[k];
            }
        })
    } else {
        linkAttr.current?.push(attr as LinkAttributes);
        cache.current?.push(attr as LinkAttributes);
    }
}

function withContext(func: (...args: any[]) => any, context: any) {
    return func.bind(context);
}

export { addNodeAttr, addLinkAttr, withContext }