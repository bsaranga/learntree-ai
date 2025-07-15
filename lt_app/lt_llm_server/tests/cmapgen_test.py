import unittest
from application.bg_tasks.cmap_initializer import ConceptMapGenerator, ConceptMap
from application.models.graph.graph_models import Node, NodeData, NodeType, Edge
from datetime import datetime

class TestConceptMapGenerator(unittest.TestCase):
    def setUp(self):
        self.prompt = "Test prompt"
        self.generator = ConceptMapGenerator(self.prompt)
        self.node_data = NodeData(
            name="A",
            incoming=0.0,
            outgoing=1.0,
            type=NodeType.ROOT,
            timestamp=datetime.now().isoformat()
        )
        self.node_a = Node("A", self.node_data)
        self.node_b = Node("B", NodeData("B", 1.0, 0.0, NodeType.LEAF, datetime.now().isoformat()))

    def test_initialize(self):
        gen = self.generator.initialize(2, 3, 4)
        self.assertEqual(gen.initial_nodes, 2)
        self.assertEqual(gen.iterations, 3)
        self.assertEqual(gen.expand_count, 4)

    def test_add_node_no_parent(self):
        self.generator.add_node(self.node_a, None)
        self.assertIn(self.node_a, self.generator.nodes)
        self.assertEqual(len(self.generator.edges), 0)

    def test_add_node_with_parent(self):
        self.generator.add_node(self.node_a, None)
        self.generator.add_node(self.node_b, self.node_a)
        self.assertIn(self.node_b, self.generator.nodes)
        self.assertEqual(len(self.generator.edges), 1)
        edge = self.generator.edges[0]
        self.assertEqual(edge.source, self.node_a)
        self.assertEqual(edge.target, self.node_b)

    def test_add_existing_node_with_parent(self):
        self.generator.add_node(self.node_a, None)
        self.generator.add_node(self.node_a, self.node_b)  # node_a already exists
        self.assertEqual(len(self.generator.nodes), 1)
        self.assertEqual(len(self.generator.edges), 1)
        edge = self.generator.edges[0]
        self.assertEqual(edge.source, self.node_b)
        self.assertEqual(edge.target, self.node_a)

    def test_get_concept_map(self):
        self.generator.add_node(self.node_a, None)
        cmap = self.generator.get_concept_map()
        self.assertIsInstance(cmap, ConceptMap)
        self.assertIn(self.node_a, cmap.nodes)

    def test_diff_concept_map(self):
        self.generator.add_node(self.node_a, None)
        cmap1 = self.generator.get_concept_map()
        # Add another node and edge
        self.generator.add_node(self.node_b, self.node_a)
        cmap2 = self.generator.get_concept_map()
        new_nodes, new_edges = self.generator.diff_concept_map(cmap1)
        self.assertIn(self.node_b, new_nodes)
        self.assertEqual(len(new_edges), 1)
        self.assertEqual(new_edges[0].source, self.node_a)
        self.assertEqual(new_edges[0].target, self.node_b)
