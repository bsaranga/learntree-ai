import Graph from 'graphology';
import chroma from 'chroma-js';
import ForceSupervisor from 'graphology-layout-force/worker';
import Sigma from 'sigma';

let nodeCount = 1;
const graph = new Graph();

graph.addNode("Node 1", { size: 15, label: "Node 1", x: 0, y: 0, color: chroma.random().hex() });

//graph.addEdge("John", "Mary", { type: "line", label: "works with", size: 5 });

const layout = new ForceSupervisor(graph, { isNodeFixed: (_, attr) => attr.highlighted});

layout.start();

function addRandomNode() {
    const node = `Node ${++nodeCount}`;
    graph.addNode(node, { size: 15, label: node, x: Math.random() * 100, y: Math.random() * 100, color: chroma.random().hex() });
    graph.addEdge("Node 1", node, { type: "line", label: "related to", size: 1 });
    //layout.refresh();
}

function refreshGraph() {
    sigmaInstance.refresh();
}

document.getElementById('btn_add_node').addEventListener('click', addRandomNode);
document.getElementById('btn_refresh_graph').addEventListener('click', refreshGraph);

const sigmaInstance = new Sigma(graph, document.getElementById("container"));