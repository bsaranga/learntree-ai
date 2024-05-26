import Graph from 'graphology';
import chroma from 'chroma-js';
import { getRandomLocationAtRadius, nodeCanvasCustomizer } from './nodeUtils.js';
import { bindNodeCollection } from './domUtils.js';
import ForceGraph from 'force-graph';
import { bidirectional } from 'graphology-shortest-path/dijkstra.js';

const graph = new Graph();
const existingGraph = JSON.parse(localStorage.getItem('exported_graph'));

if (existingGraph != null) {
    graph.import(existingGraph);
}

const forceGraph = ForceGraph()(document.getElementById('container'))
    .width(800)
    .height(600)
    .zoom(1.5)
    .graphData(getGraph())
    .linkLabel('label')
    .linkDirectionalArrowLength(6)
    .linkDirectionalArrowRelPos(1)
    .nodeCanvasObject(nodeCanvasCustomizer)
    .onNodeClick(nodeClick)
    .linkCanvasObjectMode(() => 'after')
    .linkCanvasObject((link, ctx) => {
        const MAX_FONT_SIZE = 4;
        const LABEL_NODE_MARGIN = forceGraph.nodeRelSize() * 1.5;

        const start = link.source;
        const end = link.target;

        // ignore unbound links
        if (typeof start !== 'object' || typeof end !== 'object') return;

        // calculate label positioning
        const textPos = Object.assign(...['x', 'y'].map(c => ({
        [c]: start[c] + (end[c] - start[c]) / 2 // calc middle point
        })));

        const relLink = { x: end.x - start.x, y: end.y - start.y };

        const maxTextLength = Math.sqrt(Math.pow(relLink.x, 2) + Math.pow(relLink.y, 2)) - LABEL_NODE_MARGIN * 2;

        let textAngle = Math.atan2(relLink.y, relLink.x);
        // maintain label vertical orientation for legibility
        if (textAngle > Math.PI / 2) textAngle = -(Math.PI - textAngle);
        if (textAngle < -Math.PI / 2) textAngle = -(-Math.PI - textAngle);

        const label = `${link.label}`;

        // estimate fontSize to fit in link length
        ctx.font = '1px Sans-Serif';
        const fontSize = Math.min(MAX_FONT_SIZE, maxTextLength / ctx.measureText(label).width);
        ctx.font = `${fontSize}px Sans-Serif`;
        const textWidth = ctx.measureText(label).width;
        const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); // some padding

        // draw text label (with background rect)
        ctx.save();
        ctx.translate(textPos.x, textPos.y);
        ctx.rotate(textAngle);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(- bckgDimensions[0] / 2, - bckgDimensions[1] / 2, ...bckgDimensions);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'darkgrey';
        ctx.fillText(label, 0, 0);
        ctx.restore();
    });

async function nodeClick(node, event) {
    const field = document.getElementById('field').value;
    await callApi(node.id, field);
}

function getNewNodePosition(oldNode) {
    const randomLoc = getRandomLocationAtRadius(2);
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

function getState() {
    const stateInfoElement = document.getElementById('state_info');
    const allNodes = graph.nodes();
    const allEdges = graph.edges();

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
        const { nodes, links } = forceGraph.graphData();
        const newPos = getNewNodePosition(subCategory);

        if (!graph.hasNode(node['c'])) {
            graph.addNode(node['c'], { size: 3, label: node['c'], x: newPos.x, y: newPos.y, color: chroma.random().hex() });
            graph.addEdge(subCategory, node['c'], { type: "line", label: node['m'], size: 1 });
            adjustNodeSize(subCategory);

            forceGraph.graphData(
                {
                    nodes: [...nodes, { id: node['c'], size: 3, label: node['c'], x: newPos.x, y: newPos.y, color: chroma.random().hex() }],
                    links: [...links, { source: subCategory, target: node['c'], label: node['m'], size: 1 }]
                }
            );

        } else if (!graph.hasEdge(node['c'], subCategory)) {
            graph.addEdge(subCategory, node['c'], { type: "line", label: node['m'], size: 1 });
            adjustNodeSize(subCategory);
            adjustNodeSize(node['c']);

            forceGraph.graphData(
                {
                    nodes: [...nodes],
                    links: [...links, { source: subCategory, target: node['c'], label: node['m'], size: 1 }]
                }
            );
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

    const { nodes, links } = forceGraph.graphData();
        forceGraph.graphData(
            {
                nodes: [...nodes, { id: sub_category, size: 3, label: sub_category, x: 0, y: 0, color: chroma.random().hex() }],
                links: [...links]
            }
        );

    await callApi(sub_category, field);
}

function getGraph() {
    const data = {
        nodes: graph.mapNodes(n => {
            return {
                id: n,
                ...graph.getNodeAttributes(n)
            }
        }),
        links: graph.mapEdges(e => {
            return {
                id: e,
                source: graph.source(e),
                target: graph.target(e),
                ...graph.getEdgeAttributes(e)
            }
        })
    }
    console.log(data);
    return data;
}

function getShortestPath() {
    const startingNode = document.getElementById('startingNode').value;
    const endingNode = document.getElementById('endingNode').value;
    const path = bidirectional(graph, startingNode, endingNode);
    let fullPath = "";
    
    for (let i = 0; i < path.length - 1; i++) {
        const start = path[i];
        const end = path[i + 1];
        const edge = graph.edges().find(e => (graph.source(e) === start && graph.target(e) === end) || (graph.source(e) === end && graph.target(e) === start));
        const label = graph.getEdgeAttribute(edge, 'label');
        
        fullPath += `(${path[i]})--${label}-->`;

        if (Math.abs(i - (path.length - 1)) == 1) {
            fullPath += `(${path[i + 1]})`;
        }
    }

    return fullPath;
}

function handleShortestPath() {
    const path = getShortestPath();
    document.getElementById('shortestPathDisplay').innerHTML = path;

}

getState();
document.getElementById('btn_export').addEventListener('click', exportGraph);
document.getElementById('btn_clear').addEventListener('click', clearGraph);
document.getElementById('btn_call_api').addEventListener('click', callApi);
document.getElementById('btn_submit').addEventListener('click', submit);
document.getElementById('btn_get_graph').addEventListener('click', getGraph);
document.getElementById('btn_shortest_path').addEventListener('click', handleShortestPath);

bindNodeCollection('startingNode', graph.nodes());
bindNodeCollection('endingNode', graph.nodes());