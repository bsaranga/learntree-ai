from typing import List, Dict, Any, Optional

from app.repositories.knowledge_graph_repository import knowledge_graph_repository


async def get_neighboring_nodes(
    node_id: str,
    hops: int = 1,
    direction: str = "both",
    knowledge_graph_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Retrieve neighboring nodes from a knowledge graph up to a specified number of hops.

    Uses Apache AGE Cypher queries for efficient graph traversal.

    Args:
        node_id: The ID of the source node to find neighbors for
        hops: The number of hops to traverse (default: 1)
        direction: Direction to traverse - "in" (predecessors), "out" (successors),
                   or "both" (default: "both")
        knowledge_graph_id: The ID of the knowledge graph (required for AGE queries)

    Returns:
        List of dictionaries containing node information:
        - id: The node's ID
        - name: The node's display name
        - data: The node's data attributes
        - distance: Number of hops from the source node (1 when using AGE)

        Returns empty list if node not found, hops < 1, or knowledge_graph_id not provided.
    """
    if hops < 1:
        return []

    if not knowledge_graph_id:
        return []

    # Use AGE-native neighbor query
    neighbors = await knowledge_graph_repository.get_neighbors(
        knowledge_graph_id, node_id, hops, direction
    )

    # Build result list with node details
    result = []
    for neighbor in neighbors:
        result.append({
            "id": neighbor.id,
            "name": neighbor.name,
            "data": neighbor.data.model_dump() if hasattr(neighbor.data, 'model_dump') else dict(neighbor.data),
            "distance": 1,  # AGE doesn't return distance, assume 1
        })

    # Sort by name
    result.sort(key=lambda x: x["name"])

    return result


async def trace_path(
    node_id: str,
    knowledge_graph_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Trace a path from the given node to the root of the knowledge graph.

    Uses Apache AGE Cypher queries for efficient path finding.

    Args:
        node_id: The ID of the node to trace from
        knowledge_graph_id: The ID of the knowledge graph (required for AGE queries)

    Returns:
        List of dictionaries containing node information along the path,
        ordered from the starting node to the root. Each dictionary contains:
        - id: The node's ID
        - name: The node's display name
        - data: The node's data attributes
        - position: Index in the path (0 = starting node)

        Returns empty list if node not found, no path exists, or knowledge_graph_id not provided.
    """
    if not knowledge_graph_id:
        return []

    # Use AGE-native path tracing
    path_nodes = await knowledge_graph_repository.trace_to_root(knowledge_graph_id, node_id)

    # Build result list with node details
    result = []
    for position, node in enumerate(path_nodes):
        if node.name == "":
            continue
        result.append({
            "id": node.id,
            "name": node.name,
            "data": node.data.model_dump() if hasattr(node.data, 'model_dump') else dict(node.data),
            "position": position,
        })

    return result
