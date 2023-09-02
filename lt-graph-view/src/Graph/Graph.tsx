import ForceGraph, { NodeObject } from "react-force-graph-2d";
import spawnAtNode, { IGraphNode, initializeGraph } from "./GraphGen";
import { useState } from "react";

let data = initializeGraph();

export default function Graph() {

    console.log('rendered')

    const [graphData, setGraphData] = useState(data);

    function fetchNodes() {
        setInterval(() => {
            setGraphData(({ nodes, links }) => {
                let randomNode = nodes[Math.round(Math.random()*(nodes.length - 1))];
                const newSet = spawnAtNode(randomNode, 5);
                return {
                    nodes: [...nodes, ...newSet.nodes],
                    links: [...links, ...newSet.links]
                };
            });
        }, 5)
    }

    function onClick(node: NodeObject<IGraphNode>) {
        fetchNodes()
    }
    
    return <>
        <ForceGraph graphData={graphData} enableNodeDrag={true} onNodeClick={onClick}/>
    </>
}