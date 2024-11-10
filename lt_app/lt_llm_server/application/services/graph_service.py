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

        key_node = next(node for node in nodes if node.name == key_node_name)

        for child in child_list:
            if ":" in child:
                [child_name, seed_topic] = child.split(":")
                if child_name in [node.name for node in nodes]:
                    child_node = next(node for node in nodes if node.name == child_name)
                else:
                    child_node = Node(child_name, cmap_id, "")
                    nodes.append(child_node)
                seed_node = next(node for node in nodes if node.name == seed_topic)
                edges.append(Edge(child_node.entity_id, seed_node.entity_id, cmap_id, ""))

            if child in [node.name for node in nodes]:
                child_node = next(node for node in nodes if node.name == child)
            else:
                child_node = Node(child, cmap_id, "")
                nodes.append(child_node)

            edges.append(Edge(key_node.entity_id, child_node.entity_id, cmap_id, ""))

    return (nodes, edges)
