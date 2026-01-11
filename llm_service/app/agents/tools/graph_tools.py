from typing import List, Dict, Any

from app.repositories.concept_map_repository import ConceptMapRepository
from app.core.database import AsyncSessionLocal
from app.agents.tools.graph_tool_services import graph_data_to_networkx, find_neighbors_in_graph


async def get_neighboring_nodes(
    node_id: str,
    hops: int = 1,
    direction: str = "both",
) -> List[Dict[str, Any]]:
    """
    Retrieve neighboring nodes from a concept map up to a specified number of hops.

    Looks up the concept map containing the node, fetches all graph data,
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
        repo = ConceptMapRepository(db)

        # Find which concept map contains this node
        concept_map_id = await repo.get_concept_map_id_for_node(node_id)
        if not concept_map_id:
            return []

        # Fetch all graph data for the concept map
        graph_data = await repo.get_all_graph_data(concept_map_id)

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
