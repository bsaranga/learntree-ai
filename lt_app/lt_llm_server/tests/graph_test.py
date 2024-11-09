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

class SimplifiedGraphDictTests(unittest.TestCase):
    """Testing graph dict operations piece by piece"""

    cmap_id = generate()

    graph_dict = {
        'finance': ['economics', 'accounting', 'business'],
        'stocks': ['investing', 'trading', 'economics'],
        'central-banks': ['federal-reserve', 'bank-of-england', 'european-central-bank'],
    }

    def test_key_nodes_are_retreived_from_graph_dict(self):
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        node_names_list = [node.name for node in result_set[0]]
        self.assertTrue('finance' in node_names_list)
        self.assertTrue('stocks' in node_names_list)
        self.assertTrue('central-banks' in node_names_list)

    def test_child_nodes_are_retreived_from_graph_dict(self):
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        node_names_list = [node.name for node in result_set[0]]
        self.assertTrue('economics' in node_names_list)
        self.assertTrue('accounting' in node_names_list)
        self.assertTrue('business' in node_names_list)
        self.assertTrue('investing' in node_names_list)
        self.assertTrue('trading' in node_names_list)
        self.assertTrue('federal-reserve' in node_names_list)
        self.assertTrue('bank-of-england' in node_names_list)
        self.assertTrue('european-central-bank' in node_names_list)

    def test_node_count_is_correct(self):
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        self.assertEqual(len(result_set[0]), 12)

    def test_node_relationships_exist_between_key_and_children(self):
        pass
