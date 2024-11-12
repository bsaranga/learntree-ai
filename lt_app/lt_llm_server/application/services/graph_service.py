# pylint: disable=line-too-long
"""Contains services for graph operations."""
from typing import Dict, List, Tuple
from core.entities.edge import Edge
from core.entities.node import Node

def get_graph_from_dict(cmap_id: str, graph_dict: Dict[str, List[str]]) -> Tuple[List[Node], List[Edge]]:
    """
    From the given graph_dict, return a unique node and edge list as 2-tuple.
    """
    nodes: Dict[str, Node] = {}
    edges: List[Edge] = []

    def edge_exists(edges: List[Edge], from_node: str, to_node: str) -> bool:
        """
        Check if an edge exists between two nodes.
        """
        one_way = any(edge.from_node == from_node and edge.to_node == to_node for edge in edges)
        other_way = any(edge.from_node == to_node and edge.to_node == from_node for edge in edges)
        return one_way or other_way

    def add_node(name: str) -> Node:
        if name not in nodes:
            nodes[name] = Node(name, cmap_id, "{}")
        return nodes[name]

    def add_edge(from_node: Node, to_node: Node):
        if not edge_exists(edges, from_node.entity_id, to_node.entity_id):
            edges.append(Edge(from_node.entity_id, to_node.entity_id, cmap_id, "{}"))

    for key_node_name, child_list in graph_dict.items():
        key_node = add_node(key_node_name)
        for child in child_list:
            if ":" in child:
                child_name, seed_topic = child.split(":")
                child_node = add_node(child_name)
                seed_node = add_node(seed_topic)
                add_edge(key_node, child_node)
                add_edge(child_node, seed_node)
            else:
                child_node = add_node(child)
                add_edge(key_node, child_node)

    return list(nodes.values()), edges
