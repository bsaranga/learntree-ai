import Graph from 'graphology';
import chroma from 'chroma-js';
import FA2Layout from 'graphology-layout-forceatlas2/worker';
import Sigma from 'sigma';
import { getRandomLocationAtRadius } from './nodeUtils.js';

let nodeCount = 1;
const graph = new Graph();
const existingGraph = JSON.parse(localStorage.getItem('exported_graph'));

if (existingGraph != null) {
    graph.import(existingGraph);
    nodeCount = existingGraph.nodes.length;
} else {
    graph.addNode("Node 1", { size: 5, label: "Node 1", x: 0, y: 0, color: chroma.random().hex() });
}

const layout = new FA2Layout(graph, { settings: { 
    gravity: 0.1, 
    scalingRatio: 0.15,
    slowDown: 0.5,
    adjustSizes: true,
    outboundAttractionDistribution: true
}});

layout.start();

const sigmaInstance = new Sigma(graph, document.getElementById("container"));

function addRandomNode() {
    const node = `Node ${++nodeCount}`;
    const randomNode = nodeCount == 1 ? "Node 1" : `Node ${Math.floor(Math.random() * (nodeCount - 1) + 1)}`;
    const newNodePos = getNewNodePosition(randomNode);

    graph.addNode(node, { size: 5, label: node, x: newNodePos.x, y: newNodePos.y, color: chroma.random().hex() });
    graph.addEdge(randomNode, node, { type: "line", label: "related to", size: 1 });

    adjustNodeSize(randomNode);
    getState();
}

function getNewNodePosition(oldNode) {
    const randomLoc = getRandomLocationAtRadius((Math.random()) * 5);
    const newNodePos = { 
        x: randomLoc.x + graph.getNodeAttribute(oldNode, 'x'), 
        y: randomLoc.y + graph.getNodeAttribute(oldNode, 'y') 
    };

    return newNodePos;
}

function adjustNodeSize(node) {
    const degree = graph.outboundDegree(node);
    graph.setNodeAttribute(node, 'size', 5 + degree);
}

function refreshGraph() {
    sigmaInstance.refresh();
}

function getState() {
    const stateInfoElement = document.getElementById('state_info');
    const allNodes = sigmaInstance.getGraph().nodes();
    const allEdges = sigmaInstance.getGraph().edges();

    stateInfoElement.innerHTML = `<div><strong>Nodes</strong>: ${allNodes.length}</div><div><strong>Edges</strong>: ${allEdges.length}</div>`;
}

function exportGraph() {
    const graphData = graph.export();
    localStorage.setItem('exported_graph', JSON.stringify(graphData));
}

function clearGraph() {
    localStorage.removeItem('exported_graph');
    location.reload();
}

getState();
document.getElementById('btn_add_node').addEventListener('click', addRandomNode);
document.getElementById('btn_refresh_graph').addEventListener('click', refreshGraph);
document.getElementById('btn_export').addEventListener('click', exportGraph);
document.getElementById('btn_clear').addEventListener('click', clearGraph);