# pylint: disable=missing-module-docstring
# pylint: disable=missing-function-docstring
import unittest

from application.services.conceptmap_generator import ConceptMapGenerator
import asyncio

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
        
    def test_metadata_extraction(self):
        
        prompt = "What were the implications of the 2008 financial crisis?"
        initial_nodes = 5
        iterations = 3
        expand_count = 5
        
        generator = ConceptMapGenerator(prompt, initial_nodes, iterations, expand_count)
        generator.set_model_internals("CustomGPT4_1", "test_collector")
        asyncio.run(generator.extract_metadata())
        
        cmap = generator.get_concept_map()
        
        self.assertIsNotNone(cmap.title)
        self.assertTrue(len(cmap.title) > 0)
        self.assertTrue(len(cmap.domains) > 1)
        
        print(cmap.title)
        print(cmap.domains)
