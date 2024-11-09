# pylint: disable=line-too-long
from nanoid import generate
from application.services.graph_service import get_graph_from_dict

cmap_id = generate()
seed_topics = ["geometry", "fibonacci-sequence", "recurring-patterns", "recursion", "brocolli"]
graph_dict = {
    'geometry': ['symmetry', 'tessellation', 'golden-ratio:fibonacci-sequence'], 
    'fibonacci-sequence': ['golden-ratio:fibonacci-sequence', 'spirals-in-nature', 'phyllotaxis'], 
    'recurring-patterns': ['golden-ratio:fibonacci-sequence', 'self-similarity:recursion', 'symmetry:geometry'], 
    'recursion': ['algorithmic-thinking:recursion', 'self-similarity:recurring-patterns', 'mathematical-induction'], 
    'brocolli': ['fractal-geometry:geometry', 'cauliflower', 'self-similarity:recurring-patterns']
}

elements = get_graph_from_dict(cmap_id, graph_dict)

nodes = elements[0]
edges = elements[1]

# Pick an element from the list of nodes based on a condition
for edge in edges:
    from_node = next(node for node in nodes if node.entity_id == edge.from_node)
    to_node = next(node for node in nodes if node.entity_id == edge.to_node)
    print(f"{from_node.name} -> {to_node.name}")
