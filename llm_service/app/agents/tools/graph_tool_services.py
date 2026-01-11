from typing import Dict
import networkx as nx

from app.services.models.subgraph import GraphData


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
