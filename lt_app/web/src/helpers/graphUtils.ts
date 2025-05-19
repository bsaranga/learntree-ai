// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
const sha256 = new hashes.SHA256;
import { IEdge, INode } from "@/interfaces/graph";
import { ConceptMap, ConceptNode } from "@/dtos/response/conceptmap";

//Used by the `levenshteinDistance` function
function _min(d0: number, d1: number, d2: number, bx: number, ay: number)
{
  return d0 < d1 || d2 < d1
      ? d0 > d2
          ? d2 + 1
          : d0 + 1
      : bx === ay
          ? d1
          : d1 + 1;
}

function levenshteinDistance(a: string, b: string): number {
	if (a === b) {
		return 0;
	}

	if (a.length > b.length) {
		const tmp = a;
		a = b;
		b = tmp;
	}

	let la = a.length;
	let lb = b.length;

	while (la > 0 && a.charCodeAt(la - 1) === b.charCodeAt(lb - 1)) {
		la--;
		lb--;
	}

	let offset = 0;

	while (offset < la && a.charCodeAt(offset) === b.charCodeAt(offset)) {
		offset++;
	}

	la -= offset;
	lb -= offset;

	if (la === 0 || lb < 3) {
		return lb;
	}

	let x = 0;
	let y;
	let d0;
	let d1;
	let d2;
	let d3;
	let dd: number = 0;
	let dy;
	let ay;
	let bx0;
	let bx1;
	let bx2;
	let bx3;

	const vector = [];

	for (y = 0; y < la; y++) {
		vector.push(y + 1);
		vector.push(a.charCodeAt(offset + y));
	}

	const len = vector.length - 1;

	for (; x < lb - 3; ) {
		bx0 = b.charCodeAt(offset + (d0 = x));
		bx1 = b.charCodeAt(offset + (d1 = x + 1));
		bx2 = b.charCodeAt(offset + (d2 = x + 2));
		bx3 = b.charCodeAt(offset + (d3 = x + 3));
		dd = x += 4;
		for (y = 0; y < len; y += 2) {
			dy = vector[y];
			ay = vector[y + 1];
			d0 = _min(dy, d0, d1, bx0, ay);
			d1 = _min(d0, d1, d2, bx1, ay);
			d2 = _min(d1, d2, d3, bx2, ay);
			dd = _min(d2, d3, dd, bx3, ay);
			vector[y] = dd;
			d3 = d2;
			d2 = d1;
			d1 = d0;
			d0 = dy;
		}
	}

	for (; x < lb; ) {
		bx0 = b.charCodeAt(offset + (d0 = x));
		dd = ++x;
		for (y = 0; y < len; y += 2) {
			dy = vector[y];
			vector[y] = dd = _min(dy, d0, dd, bx0, vector[y + 1]);
			d0 = dy;
		}
	}

	return dd;
}

function levenshteinSimilarity(str1: string, str2: string): number {
    const distance = levenshteinDistance(str1, str2)
    return 1 - distance / Math.max(str1.length, str2.length)
}

function randomPointOnCircle(x: number, y: number, r: number) {
    // Generate a random angle in radians
    const theta = Math.random() * 2 * Math.PI;
  
    // Calculate the coordinates in polar form
    const polarX = r * Math.cos(theta);
    const polarY = r * Math.sin(theta);
  
    // Translate the polar coordinates to the desired center
    const randomPointX = x + polarX;
    const randomPointY = y + polarY;
  
    return [randomPointX, randomPointY];
}

function polarToRectangular(r: number, theta: number) {
	return [r * Math.cos(theta), r * Math.sin(theta)];
}

function extractNodesAndEdges(graph: ConceptMap): { nodes: INode[]; edges: IEdge[];} {
	const nodesMap = new Map<string, INode>();
	const edges: IEdge[] = [];
    
    function getNodeId(name: string): string {
        return sha256.hex(name.replace(/\s+/g, "").toLowerCase());
    }

	function createNode(
		name: string,
		type: "root" | "related" = "related"
	): INode {
		const id = getNodeId(name);
		const now = new Date().toISOString();

		return {
			id,
			name,
			data: {
				name,
				incoming: type === "root" ? 0 : 1,
				outgoing: 0,
				is_root: type === "root" ? true : false,
				type: type,
				timestamp: now,
			},
		};
	}

	function incrementIncoming(id: string) {
		const node = nodesMap.get(id);
		if (node) {
			node.data.incoming += 1;
		}
	}

	function setOutgoing(id: string, count: number) {
		const node = nodesMap.get(id);
		if (node) {
			node.data.outgoing = count;
			if (count > 1) {
				node.data.expanded = true;
			}
		}
	}

	function traverse(
		node: ConceptNode,
		parentId?: string,
		type: "root" | "related" = "related"
	) {
		const nodeId = getNodeId(node.name);

		if (!nodesMap.has(nodeId)) {
			nodesMap.set(nodeId, createNode(node.name, type));
		} else if (parentId) {
			incrementIncoming(nodeId);
		}

		if (parentId) {
			const edgeId = sha256.hex(`${nodesMap.get(parentId)?.name.replace(/\s+/g, "").toLowerCase()}->${node.name.replace(/\s+/g, "").toLowerCase()}`);
			edges.push({
				id: edgeId,
				source: parentId,
				target: nodeId,
				data: {
					timestamp: new Date().toISOString(),
				},
			});
		}

		const children = node.children || [];
		setOutgoing(nodeId, children.length);

		for (const child of children) {
			traverse(child, nodeId, "related");
		}
	}

	traverse(graph.root_concept, undefined, "root");

	return {
		nodes: Array.from(nodesMap.values()),
		edges,
	};
}

export { levenshteinDistance, levenshteinSimilarity, randomPointOnCircle, polarToRectangular, extractNodesAndEdges };