# pylint: disable=line-too-long
"""Contains services for graph operations."""
from typing import Dict, List, Tuple
from core.entities.edge import Edge
from core.entities.node import Node

class GraphStruct:
    """graph data structure with helpful methods"""
    def __init__(self, cmap_id: str, nodes: List[Node], edges: List[Edge]):
        self.id = cmap_id
        self.nodes = nodes
        self.edges = edges

    def add_node(self, node: Node):
        """Add a node to the graph"""
        if not self._node_exists(node.name):
            self.nodes.append(node)
        else:
            print(f"""Node exists! \n Incoming node: (id: {node.entity_id})\n Existing node: (id: {next(node for node in self.nodes if node.name == node.name).entity_id})""")

    def add_edge(self, edge: Edge):
        """Add an edge to the graph"""
        if not self._edge_exists(edge.from_node, edge.to_node):
            if not self._edge_exists(edge.to_node, edge.from_node):
                self.edges.append(edge)

    def _node_exists(self, node_name: str) -> bool:
        """Check if a node exists in the graph"""
        return any(node for node in self.nodes if node.name == node_name)

    def _edge_exists(self, from_node: str, to_node: str) -> bool:
        """Check if an edge exists in the graph"""
        return any(edge for edge in self.edges if edge.from_node == from_node and edge.to_node == to_node)

def get_graph_from_dict(cmap_id: str, graph_dict: Dict[str, List[str]]) -> Tuple[List[Node], List[Edge]]:
    """
    From the given graph_dict, return a unique node and edge list as 2-tuple.
    """
    seed_topics = [Node(node, cmap_id, "{}") for node in graph_dict.keys()]
    graph_struct = GraphStruct(cmap_id, seed_topics, [])

    # a key node is also a seed topic
    for key_node in [seed_topic.name for seed_topic in seed_topics]:
        for child in graph_dict[key_node]:
            curr_key_node = next(node for node in graph_struct.nodes if node.name == key_node)
            c_node_name, seed_topic = child.split(":") if ":" in child else (child, None)
            seed_node = None
            if seed_topic is not None:
                seed_node = next(node for node in graph_struct.nodes if node.name == seed_topic)

            new_node = Node(c_node_name, cmap_id, "{}")
            graph_struct.add_node(new_node)
            graph_struct.add_edge(Edge(curr_key_node.entity_id, new_node.entity_id, cmap_id, "{}"))
            if seed_node is not None:
                graph_struct.add_edge(Edge(new_node.entity_id, seed_node.entity_id, cmap_id, "{}"))
            else:
                existing_node = next(node for node in graph_struct.nodes if node.name == c_node_name)
                graph_struct.add_edge(Edge(curr_key_node.entity_id, existing_node.entity_id, cmap_id, "{}"))
                if seed_node is not None:
                    graph_struct.add_edge(Edge(existing_node.entity_id, seed_node.entity_id, cmap_id, "{}"))

    return (graph_struct.nodes, graph_struct.edges)
