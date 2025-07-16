# pylint: disable=missing-module-docstring
# pylint: disable=missing-function-docstring
import unittest
from application.bg_tasks.cmap_initializer import ConceptMapGenerator

class ConceptMapGeneratorTests(unittest.TestCase):
    """
    Test class for the User entity.
    """
    def test_iteration_nodes_dict_is_created(self):
        
        prompt = "Test prompt"
        initial_nodes = 5
        iterations = 3
        expand_count = 2
        
        generator = ConceptMapGenerator(prompt, initial_nodes, iterations, expand_count)
        self.assertEqual(len(generator.iteration_nodes.keys()), iterations)
