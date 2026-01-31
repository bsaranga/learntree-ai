from typing import Dict, List, Optional
import networkx as nx

from app.services.schemas.subgraph import GraphData


def graph_data_to_networkx(graph_data: GraphData) -> nx.DiGraph:
    """
    Convert GraphData to a NetworkX DiGraph.

    Args:
        graph_data: GraphData object containing nodes and edges

    Returns:
        NetworkX DiGraph with node attributes preserved
    """
    G = nx.DiGraph()

    # Add nodes with their attributes
    for node in graph_data.nodes:
        G.add_node(
            node.id,
            name=node.name,
            data=node.data.model_dump(),
        )

    # Add edges
    for edge in graph_data.edges:
        G.add_edge(
            edge.source,
            edge.target,
            id=edge.id,
            data=edge.data,
        )

    return G


def find_neighbors_in_graph(
    G: nx.DiGraph,
    node_id: str,
    hops: int,
    direction: str,
) -> Dict[str, int]:
    """
    Find neighboring nodes in a NetworkX graph within a hop radius.

    Args:
        G: NetworkX DiGraph
        node_id: The source node ID
        hops: Number of hops to traverse
        direction: "in", "out", or "both"

    Returns:
        Dictionary mapping neighbor node IDs to their distance from the source
    """
    neighbors: Dict[str, int] = {}

    if direction == "both":
        G_undirected = G.to_undirected()
        for neighbor, distance in nx.single_source_shortest_path_length(
            G_undirected, node_id, cutoff=hops
        ).items():
            if neighbor != node_id:
                neighbors[neighbor] = distance
    elif direction == "out":
        for neighbor, distance in nx.single_source_shortest_path_length(
            G, node_id, cutoff=hops
        ).items():
            if neighbor != node_id:
                neighbors[neighbor] = distance
    elif direction == "in":
        G_reversed = G.reverse()
        for neighbor, distance in nx.single_source_shortest_path_length(
            G_reversed, node_id, cutoff=hops
        ).items():
            if neighbor != node_id:
                neighbors[neighbor] = distance

    return neighbors


def find_path_to_root(
    G: nx.DiGraph,
    node_id: str,
) -> Optional[List[str]]:
    """
    Find the shortest path from a node to the root of the graph.

    The root is identified as a node with type="static_root" in its data.
    Traverses backwards along edges (from target to source) to find the path.

    Args:
        G: NetworkX DiGraph
        node_id: The starting node ID

    Returns:
        List of node IDs from node_id to the root (inclusive), or None if no path exists
    """
    # Find the root node (type="static_root")
    root_id = None
    for nid, attrs in G.nodes(data=True):
        node_data = attrs.get("data", {})
        if node_data.get("type") == "static_root":
            root_id = nid
            break

    if root_id is None:
        return None

    if node_id == root_id:
        return [node_id]

    # Reverse the graph to traverse from children to parents
    G_reversed = G.reverse()

    try:
        path = nx.shortest_path(G_reversed, source=node_id, target=root_id)
        return path
    except nx.NetworkXNoPath:
        return None
    except nx.NodeNotFound:
        return None
