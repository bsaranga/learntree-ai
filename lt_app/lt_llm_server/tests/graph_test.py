# pylint: disable=missing-module-docstring
# pylint: disable=missing-function-docstring
# pylint: disable=line-too-long
import unittest
from nanoid import generate
from application.services.graph_service import get_graph_from_dict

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

    def test_edge_count_indicates_uniqueness(self):
        res = get_graph_from_dict(self.cmap_id, self.graph_dict)
        edges = res[1]
        self.assertEqual(len(edges), 18)
