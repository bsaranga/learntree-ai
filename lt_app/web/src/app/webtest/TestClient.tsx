'use client'

import { ConceptMap, ConceptNode } from "@/dtos/response/conceptmap";
import GenAIModel from "@/enums/genAIModels"
import { neoFetchClient } from "@/helpers/clientUtils"
import { INode } from "@/interfaces/graph";
import directStreamParser from "@/parsers/directParser";
import { useState } from "react";
// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
const sha256 = new hashes.SHA256;

type Edge = {
    id: string;
    source: string;
    target: string;
    data: {
        timestamp: string;
    }
};

/**
 * Extracts nodes and edges from a recursive concept map
 */
function extractNodesAndEdges(graph: ConceptMap): {
	nodes: INode[];
	edges: Edge[];
} {
	const nodesMap = new Map<string, INode>();
	const edges: Edge[] = [];
    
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
			edges.push({
				id: `${parentId}->${nodeId}`,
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

export default function TestClient() {
    const [nodes, setNodes] = useState<INode[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);

    async function handleClick() {
        const streamResponse = await neoFetchClient('/graph/init2', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'GenAIModel': GenAIModel.GPT4o,
            },
            body: JSON.stringify({
                "prompt": "Explain the process of photosynthesis in detail.",
                "name": "Photosynthesis process",
                "field": "Biology",
                "init_num": 7
            })
        });

        const streamReader = streamResponse.body?.getReader();
        if (streamReader) {
            streamReader.closed.then(() => {
                console.log("Stream closed");
            });

            let parsedNodes: INode[] = [];
            let parsedEdges: Edge[] = [];
            let parsedHierarchy: ConceptMap | null = null;
            await directStreamParser(streamReader, (chunk: string) => {
                try {
                    parsedHierarchy = JSON.parse(chunk) as ConceptMap;
                    const { nodes, edges } = extractNodesAndEdges(parsedHierarchy);
                    parsedNodes = nodes;
                    parsedEdges = edges;
                } catch (error) {
                    console.error("Skipping invalid JSON chunk");
                }
            });
            console.log(parsedNodes);
            console.log(parsedEdges);
            console.log(parsedHierarchy);
        } else {
            throw new Error("No stream reader");
        }
    }

    return (
        <button onClick={handleClick} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Test</button>
    )
}