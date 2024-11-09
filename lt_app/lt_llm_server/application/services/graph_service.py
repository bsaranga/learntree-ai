# pylint: disable=line-too-long
"""Contains services for graph operations."""
from typing import Dict, List, Optional, Tuple
from core.entities.edge import Edge
from core.entities.node import Node

def get_graph_from_dict(cmap_id: str, graph_dict: Dict[str, List[str]]) -> Tuple[List[Node], List[Edge]]:
    """
    From the given graph_dict, return a unique node and edge list as 2-tuple.
    """
    nodes: List[Node] = []
    edges: List[Edge] = []

    # add the graph_dict keys as seed_topic nodes into the nodes list
    # iterate over each child in the array, if the child contains a colon:
        # split the child into two parts, the child name and the seed_topic
        # create a new node for the child, and retreive the seed_node
        # add the new node to the graph_struct, add an edge between child and seed_node
    # if the child doesn't contain a colon, add it as a new node and add an edge between the child and the key node
    # return the nodes and edges as a 2-tuple

    nodes.extend(Node(seed_topic, cmap_id, "") for seed_topic in graph_dict.keys())

    for key_node_name, child_list in graph_dict.items():
        for child in child_list:
            child_node = Node(child, cmap_id, "")
            nodes.append(child_node)

    return (nodes, edges)
