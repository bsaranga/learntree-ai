import Graph from 'graphology';
import chroma from 'chroma-js';
import ForceSupervisor from 'graphology-layout-force/worker';
import FA2Layout from 'graphology-layout-forceatlas2/worker';
import Sigma from 'sigma';
import { getRandomLocationAtRadius } from './nodeUtils.js';

const graph = new Graph();
const existingGraph = JSON.parse(localStorage.getItem('exported_graph'));

if (existingGraph != null) {
    graph.import(existingGraph);
}

/* const layout = new ForceSupervisor(graph, {
    settings: {
        gravity: 0.05,
        inertia: 0.1,
        attraction: 0.005,
        repulsion: 0.015,
    }
}); */

const layout = new FA2Layout(graph, {
    settings: {
        gravity: 0.01,
        scalingRatio: 0.5,
        outboundAttractionDistribution: true,
        adjustSizes: true,
        slowDown: .75,
    }
})

layout.start();

const sigmaInstance = new Sigma(graph, document.getElementById("container"), {
    renderLabels: true,
    renderEdgeLabels: true,
    zoomToSizeRatioFunction: (size) => size/2.5,
});

sigmaInstance.on('clickNode', async (event) => {
    const field = document.getElementById('field').value;
    await callApi(event.node, field);
})

function getNewNodePosition(oldNode) {
    const randomLoc = getRandomLocationAtRadius((Math.random()) * 1);
    const newNodePos = { 
        x: randomLoc.x + graph.getNodeAttribute(oldNode, 'x'), 
        y: randomLoc.y + graph.getNodeAttribute(oldNode, 'y') 
    };

    return newNodePos;
}

function adjustNodeSize(node) {
    const degree = graph.outboundDegree(node);
    graph.setNodeAttribute(node, 'size', 3 + degree);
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

async function callApi(subCategory, field) {

    function pushNode(node) {
        console.log(graph.order);
        const newPos = getNewNodePosition(subCategory);
        if (!graph.hasNode(node['c'])) {
            graph.addNode(node['c'], { size: 3, label: node['c'], x: newPos.x, y: newPos.y, color: chroma.random().hex() });
            graph.addEdge(node['c'], subCategory, { type: "line", label: node['m'], size: 1 });
            adjustNodeSize(subCategory);
        } else if (!graph.hasEdge(node['c'], subCategory)) {
            graph.addEdge(node['c'], subCategory, { type: "line", label: node['m'], size: 1 });
            adjustNodeSize(subCategory);
            adjustNodeSize(node['c']);
        }
    }
    
    if (subCategory != null && field != null) {
        const path = 'http://localhost:8000/expand/stream';
    
        const header = new Headers();
        header.set('Content-Type', 'text/event-stream');

        const body = JSON.stringify({
            input: {
                category: subCategory,
                field: field
            }
        });

        const response = await fetch(path, {
            method: 'POST',
            headers: header,
            body: body
        });

        const reader = response.body.getReader();

        const stream = new ReadableStream({
            start(controller) {
                const decoder = new TextDecoder();
                let buffer = '';
                let lastLine = null;
                let count = 1;

                reader.read().then(function processText({ done, value }) {
                    if (done) {
                        console.log('Stream complete');
                        pushNode(lastLine);
                        controller.close();
                        return;
                    }

                    buffer += decoder.decode(value, { stream: true });

                    const lines = buffer.split('\n');
                    buffer = lines.pop();

                    for (const line of lines) {
                        if (line.startsWith('data:')) {
                            const data = JSON.parse(line.substring(6));
                            if (Array.isArray(data)) {
                                lastLine = data[data.length - 1];
                                if (data.length > count) {
                                    pushNode(data[data.length - 2]);
                                    count += 1;
                                }
                            }
                        }
                    }

                    return reader.read().then(processText);
                });
            }
        })
    }
}

async function submit() {
    const sub_category = document.getElementById('sub-category').value;
    const field = document.getElementById('field').value;
    graph.addNode(sub_category, { size: 3, label: sub_category, x: 0, y: 0, color: chroma.random().hex() });

    await callApi(sub_category, field);
}

getState();
document.getElementById('btn_refresh_graph').addEventListener('click', refreshGraph);
document.getElementById('btn_export').addEventListener('click', exportGraph);
document.getElementById('btn_clear').addEventListener('click', clearGraph);
document.getElementById('btn_call_api').addEventListener('click', callApi);
document.getElementById('btn_submit').addEventListener('click', submit);