# pylint: disable=missing-module-docstring
# pylint: disable=missing-function-docstring
# pylint: disable=line-too-long
from typing import Dict, List, Tuple
import unittest
from nanoid import generate

from core.entities.edge import Edge
from core.entities.node import Node

def get_graph_from_dict(cmap_id: str, graph_dict: Dict[str, List[str]]) -> Tuple[List[Node], List[Edge]]:
    """
    From the given graph_dict, return a unique node and edge list as 2-tuple.
    """
    seed_topics = [Node(node, cmap_id, "{}") for node in graph_dict.keys()]
    nodes: List[Node] = seed_topics
    edges: List[Edge] = []

    # a key node is also a seed topic
    for key_node in [seed_topic.name for seed_topic in seed_topics]:
        for child in graph_dict[key_node]:
            c_node_name, seed_topic = child.split(":") if ":" in child else (child, None)
            if c_node_name not in [node.name for node in nodes]:
                nodes.append(Node(c_node_name, cmap_id, "{}"))
                # add edge

    return (nodes, edges)

class GetGraphFromDictFuncTests(unittest.TestCase):
    """
    Testing various graph related functions, data-structures, etc

    Info:
    - unique node count: 15
    - unique edge count: 
    """
    cmap_id = generate()
    seed_topics = ["geometry", "fibonacci-sequence", "recurring-patterns", "recursion", "brocolli"]
    graph_dict = {
        'geometry': ['symmetry', 'tessellation', 'golden-ratio:fibonacci-sequence'], 
        'fibonacci-sequence': ['golden-ratio:fibonacci-sequence', 'spirals-in-nature', 'phyllotaxis'], 
        'recurring-patterns': ['golden-ratio:fibonacci-sequence', 'self-similarity:recursion', 'symmetry:geometry'], 
        'recursion': ['algorithmic-thinking:recursion', 'self-similarity:recurring-patterns', 'mathematical-induction'], 
        'brocolli': ['fractal-geometry:geometry', 'cauliflower', 'self-similarity:recurring-patterns']
    }

    def test_returned_nodes_contain_all_seedtopics(self):
        res = get_graph_from_dict(self.cmap_id, self.graph_dict)
        nodes = res[0]
        for topic in self.seed_topics:
            self.assertIn(topic, [node.name for node in nodes])

    def test_node_count_indicates_uniqueness(self):
        res = get_graph_from_dict(self.cmap_id, self.graph_dict)
        nodes = res[0]
        self.assertEqual(len(nodes), 15)
