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

    def test_unique_node_count(self):
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        self.assertEqual(len(result_set[0]), 15)

    def test_unique_edge_count(self):
        """
        1. geometry -> symmetry
        2. geometry -> tessellation
        3. geometry -> golden-ratio
        4. golden-ratio -> fibonacci-sequence
        5. fibonacci-sequence -> spirals-in-nature
        6. fibonacci-sequence -> phyllotaxis
        7. recurring-patterns -> golden-ratio
        8. recurring-patterns -> self-similarity
        9. self-similarity -> recursion
        10. recurring-patterns -> symmetry
        11. recursion -> algorithmic-thinking
        12. recursion -> mathematical-induction
        13. brocolli -> fractal-geometry
        14. fractal-geometry -> geometry
        15. brocolli -> cauliflower
        16. brocolli -> self-similarity
        """
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        self.assertEqual(len(result_set[1]), 16)

    def test_two_way_nodes_should_not_exist(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        fibonacci_sequence = next(node for node in nodes if node.name == 'fibonacci-sequence')
        golden_ratio = next(node for node in nodes if node.name == 'golden-ratio')

        gr_to_fib = any(edge.from_node == golden_ratio.entity_id and edge.to_node == fibonacci_sequence.entity_id for edge in edges)
        fib_to_gr = any(edge.from_node == fibonacci_sequence.entity_id and edge.to_node == golden_ratio.entity_id for edge in edges)

        self.assertTrue(gr_to_fib)
        self.assertFalse(fib_to_gr)

    def test_all_seed_nodes_are_present(self):
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        node_names_list = [node.name for node in result_set[0]]
        self.assertTrue('geometry' in node_names_list)
        self.assertTrue('fibonacci-sequence' in node_names_list)
        self.assertTrue('recurring-patterns' in node_names_list)
        self.assertTrue('recursion' in node_names_list)
        self.assertTrue('brocolli' in node_names_list)

    def test_no_duplicate_seed_nodes(self):
        result_set = get_graph_from_dict(self.cmap_id, self.graph_dict)
        node_names_list = [node.name for node in result_set[0]]
        self.assertEqual(node_names_list.count('geometry'), 1)
        self.assertEqual(node_names_list.count('fibonacci-sequence'), 1)
        self.assertEqual(node_names_list.count('recurring-patterns'), 1)
        self.assertEqual(node_names_list.count('recursion'), 1)
        self.assertEqual(node_names_list.count('brocolli'), 1)

    def test_edges_from_geometry_to_child_nodes(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # first child node
        symmetry = next(node for node in nodes if node.name == 'symmetry')
        tessellation = next(node for node in nodes if node.name == 'tessellation')
        golden_ratio = next(node for node in nodes if node.name == 'golden-ratio')

        # first set of relationships
        geometry = next(node for node in nodes if node.name == 'geometry')
        geometry_to_symmetry = next(edge for edge in edges if edge.from_node == geometry.entity_id and edge.to_node == symmetry.entity_id)
        geometry_to_tessellation = next(edge for edge in edges if edge.from_node == geometry.entity_id and edge.to_node == tessellation.entity_id)
        geometry_to_golden_ratio = next(edge for edge in edges if edge.from_node == geometry.entity_id and edge.to_node == golden_ratio.entity_id)

        # first set of assertions
        self.assertTrue(geometry_to_symmetry.from_node == geometry.entity_id and geometry_to_symmetry.to_node == symmetry.entity_id)
        self.assertTrue(geometry_to_tessellation.from_node == geometry.entity_id and geometry_to_tessellation.to_node == tessellation.entity_id)
        self.assertTrue(geometry_to_golden_ratio.from_node == geometry.entity_id and geometry_to_golden_ratio.to_node == golden_ratio.entity_id)

    def test_edges_from_fibonacci_sequence_to_child_nodes(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # nodes
        fib = next(node for node in nodes if node.name == 'fibonacci-sequence')
        golden_ratio = next(node for node in nodes if node.name == 'golden-ratio')
        spirals_in_nature = next(node for node in nodes if node.name == 'spirals-in-nature')
        phyllotaxis = next(node for node in nodes if node.name == 'phyllotaxis')

        # relationships
        gr_to_fib_exists = any(edge.from_node == golden_ratio.entity_id and edge.to_node == fib.entity_id for edge in edges)
        fib_to_gr_does_not_exists = not any(edge.from_node == fib.entity_id and edge.to_node == golden_ratio.entity_id for edge in edges)
        fib_to_spirals_exists = any(edge.from_node == fib.entity_id and edge.to_node == spirals_in_nature.entity_id for edge in edges)
        fib_to_phyllotaxis_exists = any(edge.from_node == fib.entity_id and edge.to_node == phyllotaxis.entity_id for edge in edges)

        # assertions
        self.assertTrue(gr_to_fib_exists)
        self.assertTrue(fib_to_gr_does_not_exists)
        self.assertTrue(fib_to_spirals_exists)
        self.assertTrue(fib_to_phyllotaxis_exists)

    def test_edges_from_recurring_patterns_to_child_nodes(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # nodes
        recurring_patterns = next(node for node in nodes if node.name == 'recurring-patterns')
        golden_ratio = next(node for node in nodes if node.name == 'golden-ratio')
        self_similarity = next(node for node in nodes if node.name == 'self-similarity')
        symmetry = next(node for node in nodes if node.name == 'symmetry')

        # relationships
        rec_to_gr_exists = any(edge.from_node == recurring_patterns.entity_id and edge.to_node == golden_ratio.entity_id for edge in edges)
        rec_to_ss_exists = any(edge.from_node == recurring_patterns.entity_id and edge.to_node == self_similarity.entity_id for edge in edges)
        rec_to_symmetry_exists = any(edge.from_node == recurring_patterns.entity_id and edge.to_node == symmetry.entity_id for edge in edges)

        # assertions
        self.assertTrue(rec_to_gr_exists)
        self.assertTrue(rec_to_ss_exists)
        self.assertTrue(rec_to_symmetry_exists) 

    def test_edges_from_recursion_to_child_nodes(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # nodes
        recursion = next(node for node in nodes if node.name == 'recursion')
        algorithmic_thinking = next(node for node in nodes if node.name == 'algorithmic-thinking')
        self_similarity = next(node for node in nodes if node.name == 'self-similarity')
        mathematical_induction = next(node for node in nodes if node.name == 'mathematical-induction')

        # relationships
        at_to_rec_does_not_exists = not any(edge.from_node == algorithmic_thinking.entity_id and edge.to_node == recursion.entity_id for edge in edges)
        rec_to_at_exists = any(edge.from_node == recursion.entity_id and edge.to_node == algorithmic_thinking.entity_id for edge in edges)
        rec_to_ss_does_not_exists = not any(edge.from_node == recursion.entity_id and edge.to_node == self_similarity.entity_id for edge in edges)
        ss_to_rec_exists = any(edge.from_node == self_similarity.entity_id and edge.to_node == recursion.entity_id for edge in edges)
        rec_to_mi_exists = any(edge.from_node == recursion.entity_id and edge.to_node == mathematical_induction.entity_id for edge in edges)

        # assertions
        self.assertTrue(at_to_rec_does_not_exists)
        self.assertTrue(rec_to_at_exists)
        self.assertTrue(rec_to_ss_does_not_exists)
        self.assertTrue(rec_to_mi_exists)
        self.assertTrue(ss_to_rec_exists)

    def test_edges_from_brocolli_to_child_nodes(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # nodes
        geometry = next(node for node in nodes if node.name == 'geometry')
        brocolli = next(node for node in nodes if node.name == 'brocolli')
        fractal_geometry = next(node for node in nodes if node.name == 'fractal-geometry')
        cauliflower = next(node for node in nodes if node.name == 'cauliflower')
        self_similarity = next(node for node in nodes if node.name == 'self-similarity')

        # relationships
        fg_to_geometry_exists = any(edge.from_node == fractal_geometry.entity_id and edge.to_node == geometry.entity_id for edge in edges)
        brocolli_to_fg_exists = any(edge.from_node == brocolli.entity_id and edge.to_node == fractal_geometry.entity_id for edge in edges)
        brocolli_to_cauliflower_exists = any(edge.from_node == brocolli.entity_id and edge.to_node == cauliflower.entity_id for edge in edges)
        brocolli_to_ss_exists = any(edge.from_node == brocolli.entity_id and edge.to_node == self_similarity.entity_id for edge in edges)

        # assertions
        self.assertTrue(fg_to_geometry_exists)
        self.assertTrue(brocolli_to_fg_exists)
        self.assertTrue(brocolli_to_cauliflower_exists)
        self.assertTrue(brocolli_to_ss_exists)

class GraphDictExtractionBaseTests(unittest.TestCase):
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
        self.assertEqual(len(result_set[0]), 11)

    def test_node_relationships_exist_between_key_and_children(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # first set of nodes
        finance = next(node for node in nodes if node.name == 'finance')
        economics = next(node for node in nodes if node.name == 'economics')
        accounting = next(node for node in nodes if node.name == 'accounting')
        business = next(node for node in nodes if node.name == 'business')

        # first set of relationships
        finance_to_economics = next(edge for edge in edges if edge.from_node == finance.entity_id and edge.to_node == economics.entity_id)
        finance_to_accounting = next(edge for edge in edges if edge.from_node == finance.entity_id and edge.to_node == accounting.entity_id)
        finance_to_business = next(edge for edge in edges if edge.from_node == finance.entity_id and edge.to_node == business.entity_id)

        # first set of assertions
        self.assertTrue(finance_to_economics.from_node == finance.entity_id and finance_to_economics.to_node == economics.entity_id)
        self.assertTrue(finance_to_accounting.from_node == finance.entity_id and finance_to_accounting.to_node == accounting.entity_id)
        self.assertTrue(finance_to_business.from_node == finance.entity_id and finance_to_business.to_node == business.entity_id)

        # second set of nodes
        stocks = next(node for node in nodes if node.name == 'stocks')
        investing = next(node for node in nodes if node.name == 'investing')
        trading = next(node for node in nodes if node.name == 'trading')

        # second set of relationships
        stocks_to_investing = next(edge for edge in edges if edge.from_node == stocks.entity_id and edge.to_node == investing.entity_id)
        stocks_to_trading = next(edge for edge in edges if edge.from_node == stocks.entity_id and edge.to_node == trading.entity_id)
        stocks_to_economics = next(edge for edge in edges if edge.from_node == stocks.entity_id and edge.to_node == economics.entity_id)

        # second set of assertions
        self.assertTrue(stocks_to_investing.from_node == stocks.entity_id and stocks_to_investing.to_node == investing.entity_id)
        self.assertTrue(stocks_to_trading.from_node == stocks.entity_id and stocks_to_trading.to_node == trading.entity_id)
        self.assertTrue(stocks_to_economics.from_node == stocks.entity_id and stocks_to_economics.to_node == economics.entity_id)

        # third set of nodes
        central_banks = next(node for node in nodes if node.name == 'central-banks')
        federal_reserve = next(node for node in nodes if node.name == 'federal-reserve')
        bank_of_england = next(node for node in nodes if node.name == 'bank-of-england')
        european_central_bank = next(node for node in nodes if node.name == 'european-central-bank')

        # third set of relationships
        central_banks_to_federal_reserve = next(edge for edge in edges if edge.from_node == central_banks.entity_id and edge.to_node == federal_reserve.entity_id)
        central_banks_to_bank_of_england = next(edge for edge in edges if edge.from_node == central_banks.entity_id and edge.to_node == bank_of_england.entity_id)
        central_banks_to_european_central_bank = next(edge for edge in edges if edge.from_node == central_banks.entity_id and edge.to_node == european_central_bank.entity_id)

        # third set of assertions
        self.assertTrue(central_banks_to_federal_reserve.from_node == central_banks.entity_id and central_banks_to_federal_reserve.to_node == federal_reserve.entity_id)
        self.assertTrue(central_banks_to_bank_of_england.from_node == central_banks.entity_id and central_banks_to_bank_of_england.to_node == bank_of_england.entity_id)
        self.assertTrue(central_banks_to_european_central_bank.from_node == central_banks.entity_id and central_banks_to_european_central_bank.to_node == european_central_bank.entity_id)

class GraphDictExtractionSubNodeTests(unittest.TestCase):
    """Testing edges from child nodes to seed nodes"""

    cmap_id = generate()
    graph_dict = {
        'botany': ['petals', 'tree-barks:trees', 'flowers:plants'],
        'plants': ['photosynthesis', 'cell-structure:botany', 'plant-anatomy'],
        'trees': ['tree-rings', 'tree-roots', 'tree-leaves:botany']
    }

    def test_child_nodes_have_relationships_to_seed_nodes(self):
        [nodes, edges] = get_graph_from_dict(self.cmap_id, self.graph_dict)

        # first child node to seed node relationship
        tree_barks = next(node for node in nodes if node.name == 'tree-barks')
        trees = next(node for node in nodes if node.name == 'trees')
        tree_barks_to_trees = next(edge for edge in edges if edge.from_node == tree_barks.entity_id and edge.to_node == trees.entity_id)
        self.assertIsNotNone(tree_barks_to_trees)
        self.assertEqual(tree_barks_to_trees.from_node, tree_barks.entity_id)
        self.assertEqual(tree_barks_to_trees.to_node, trees.entity_id)

        # second child node to seed node relationship
        flowers = next(node for node in nodes if node.name == 'flowers')
        plants = next(node for node in nodes if node.name == 'plants')
        flowers_to_plants = next(edge for edge in edges if edge.from_node == flowers.entity_id and edge.to_node == plants.entity_id)
        self.assertIsNotNone(flowers_to_plants)
        self.assertEqual(flowers_to_plants.from_node, flowers.entity_id)
        self.assertEqual(flowers_to_plants.to_node, plants.entity_id)

        # third child node to seed node relationship
        cell_structure = next(node for node in nodes if node.name == 'cell-structure')
        botany = next(node for node in nodes if node.name == 'botany')
        cell_structure_to_botany = next(edge for edge in edges if edge.from_node == cell_structure.entity_id and edge.to_node == botany.entity_id)
        self.assertIsNotNone(cell_structure_to_botany)
        self.assertEqual(cell_structure_to_botany.from_node, cell_structure.entity_id)
        self.assertEqual(cell_structure_to_botany.to_node, botany.entity_id)

        # fourth child node to seed node relationship
        tree_leaves = next(node for node in nodes if node.name == 'tree-leaves')
        botany = next(node for node in nodes if node.name == 'botany')
        tree_leaves_to_botany = next(edge for edge in edges if edge.from_node == tree_leaves.entity_id and edge.to_node == botany.entity_id)
        self.assertIsNotNone(tree_leaves_to_botany)
        self.assertEqual(tree_leaves_to_botany.from_node, tree_leaves.entity_id)
        self.assertEqual(tree_leaves_to_botany.to_node, botany.entity_id)
