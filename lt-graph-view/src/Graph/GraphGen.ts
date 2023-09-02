import { LinkObject, NodeObject } from "react-force-graph-2d";
import { v4 as uuidv4 } from "uuid";

export interface IGraphNode extends NodeObject {
    id: string;
}

export interface IGraphLink extends LinkObject {
    source: string;
    target: string;
}

export interface IGraphData {
    nodes: IGraphNode[];
    links: IGraphLink[];
}

export function initializeGraph(): IGraphData {
    const nodeId1 = uuidv4();
    const nodeId2 = uuidv4();

    const graphData: IGraphData = {
        nodes: [{id: nodeId1}, {id: nodeId2}],
        links: [{source: nodeId1, target: nodeId2}],
    }

    return graphData;
}

export default function spawnAtNode(node: NodeObject<IGraphNode>, count: number): IGraphData {
    
    const newGraphData: IGraphData = {
        nodes: [],
        links: [],
    }
    for (let index = 0; index < count; index++) {
        
        const newNodeId = uuidv4(); 
        
        newGraphData?.nodes.push({
            id: newNodeId,
            x: node.x,
            y: node.y,
        });

        newGraphData?.links.push({
            source: node.id,
            target: newNodeId,
        })
    }

    return newGraphData;
}