import unittest

from application.services.conceptmap_generator import ConceptMapGenerator
import asyncio

from evaluator.llmeval import LLMEvaluator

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
        
        evaluator = LLMEvaluator()
        
        prompt = "What were the implications of the 2008 financial crisis?"
        initial_nodes = 5
        iterations = 3
        expand_count = 5
        
        generator = ConceptMapGenerator(prompt, initial_nodes, iterations, expand_count)
        generator.set_model_internals("CustomGPT4_1", "test_collector")
        asyncio.run(generator.extract_metadata())
        
        cmap = generator.get_concept_map()
        
        title_ref = [
            "Implications of the Financial Crisis of 2008",
            "Consequences of the 2008 Economic Downturn",
            "Effects of the Global Financial Crisis 2008",
            "Outcomes of the 2008 Banking Collapse",
            "Results of the 2008 Financial Meltdown",
            "Impact of the 2008 Credit Crunch",
            "Repercussions of the 2008 Financial Crisis",
            "Long-term Effects of the 2008 Market Crash",
            "Aftermath of the 2008 Global Recession",
            "Ramifications of the 2008 Financial Turmoil",
            "Legacy of the 2008 Economic Crisis"
        ]
        
        domain_ref = [
            'Economics, Finance, Banking, Global Markets',
            'Economic Policy, Financial Regulation, Market Stability',
            'Financial Institutions, Risk Management, Economic Theory',
            'Global Trade, Investment, Economic Growth, Political Science',
            'Financial Systems, Economic Indicators, Market Analysis',
            'Macroeconomics, Microeconomics, Behavioral Economics',
            'Financial Crises, Economic History, Policy Responses',
            'Economic Recovery, Fiscal Policy, Monetary Policy',
            'Financial Literacy, Economic Education, Market Psychology',
            'Economic Inequality, Social Impact, Economic Development',
            'Financial Innovation, Economic Resilience, Market Dynamics',
            'Globalization, Trade Relations, Economic Integration',
            'Financial Technology, Digital Economy, Economic Trends',
            'Economic Forecasting, Market Predictions, Economic Models',
            'Financial Ethics, Corporate Governance, Economic Justice',
        ]
        
        title_eval_result = evaluator.bleu_score(title_ref, cmap.title)
        domain_eval_result = evaluator.bleu_score(domain_ref, ", ".join(cmap.domains), weights=[0.5,0.5,0,0])
        
        print(f"Title: {cmap.title}, Score: {title_eval_result.score}")
        print(f"Domains: {cmap.domains}, Score: {domain_eval_result.score}")
        
        self.assertIsNotNone(cmap.title)
        self.assertIsNotNone(cmap.domains)
        self.assertGreater(len(cmap.domains), 0)
        self.assertGreater(title_eval_result.score, 0.70)
        self.assertGreater(domain_eval_result.score, 0.70)
        
    def test_generate_first_level(self):
        
        prompt = "What are the fundamental forces in physics?"
        initial_nodes = 7
        iterations = 2
        expand_count = 5
        
        generator = ConceptMapGenerator(prompt, initial_nodes, iterations, expand_count)
        generator.set_model_internals("CustomGPT4_1", "test_collector")
        asyncio.run(generator.extract_metadata())
        asyncio.run(generator.generate_first_level())
            
        generator.view_graph()
            
