from typing import List, Dict, Any

from app.repositories.knowledge_graph_repository import KnowledgeGraphRepository
from app.core.database import AsyncSessionLocal
from app.agents.tools.graph_tool_services import graph_data_to_networkx, find_neighbors_in_graph, find_path_to_root


async def get_neighboring_nodes(
    node_id: str,
    hops: int = 1,
    direction: str = "both",
) -> List[Dict[str, Any]]:
    """
    Retrieve neighboring nodes from a knowledge graph up to a specified number of hops.

    Looks up the knowledge graph containing the node, fetches all graph data,
    converts to a NetworkX DiGraph, and finds all nodes within the hop radius.

    Args:
        node_id: The ID of the source node to find neighbors for
        hops: The number of hops to traverse (default: 1)
        direction: Direction to traverse - "in" (predecessors), "out" (successors),
                   or "both" (default: "both")

    Returns:
        List of dictionaries containing node information:
        - id: The node's ID
        - name: The node's display name
        - data: The node's data attributes
        - distance: Number of hops from the source node

        Returns empty list if node not found or hops < 1.
    """
    if hops < 1:
        return []

    async with AsyncSessionLocal() as db:
        repo = KnowledgeGraphRepository(db)

        # Find which knowledge graph contains this node
        knowledge_graph_id = await repo.get_knowledge_graph_id_for_node(node_id)
        if not knowledge_graph_id:
            return []

        # Fetch all graph data for the knowledge graph
        graph_data = await repo.get_all_graph_data(knowledge_graph_id)

    # Convert to NetworkX graph
    G = graph_data_to_networkx(graph_data)

    if node_id not in G:
        return []

    # Find neighbors
    neighbors = find_neighbors_in_graph(G, node_id, hops, direction)

    # Build result list with node details
    result = []
    for neighbor_id, distance in neighbors.items():
        node_attrs = G.nodes[neighbor_id]
        result.append({
            "id": neighbor_id,
            "name": node_attrs.get("name", ""),
            "data": node_attrs.get("data", {}),
            "distance": distance,
        })

    # Sort by distance, then by name
    result.sort(key=lambda x: (x["distance"], x["name"]))

    return result

async def trace_path(
    node_id: str,
) -> List[Dict[str, Any]]:
    """
    Trace a path from the given node to the root of the knowledge graph.

    Finds the shortest path from the specified node back to the static_root node,
    traversing backwards along edges.

    Args:
        node_id: The ID of the node to trace from

    Returns:
        List of dictionaries containing node information along the path,
        ordered from the starting node to the root. Each dictionary contains:
        - id: The node's ID
        - name: The node's display name
        - data: The node's data attributes
        - position: Index in the path (0 = starting node)

        Returns empty list if node not found or no path to root exists.
    """
    async with AsyncSessionLocal() as db:
        repo = KnowledgeGraphRepository(db)

        # Find which knowledge graph contains this node
        knowledge_graph_id = await repo.get_knowledge_graph_id_for_node(node_id)
        if not knowledge_graph_id:
            return []

        # Fetch all graph data for the knowledge graph
        graph_data = await repo.get_all_graph_data(knowledge_graph_id)

    # Convert to NetworkX graph
    G = graph_data_to_networkx(graph_data)

    if node_id not in G:
        return []

    # Find path to root
    path = find_path_to_root(G, node_id)

    if path is None:
        return []

    # Build result list with node details
    result = []
    for position, path_node_id in enumerate(path):
        node_attrs = G.nodes[path_node_id]
        if node_attrs.get("name") == "":
            continue
        result.append({
            "id": path_node_id,
            "name": node_attrs.get("name", ""),
            "data": node_attrs.get("data", {}),
            "position": position,
        })

    return result