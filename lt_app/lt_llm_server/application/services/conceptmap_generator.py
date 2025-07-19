import networkx as nx
from datetime import datetime
from baml_src.helpers import collect_from_stream_list
from baml_client.async_client import b as ba
from baml_py import ClientRegistry, Collector
from infrastructure.websockets.ConnectionManager import ConnectionManager, connection_manager_instance
from application.models.graph.graph_models import Edge, Node, NodeData, NodeType, ConceptMap

class ConceptMapGenerator:
    def __init__(self, prompt: str, initial_nodes: int, iterations: int, expand_count: int) -> None:
        self.prompt = prompt
        self.nodes: list[Node] = []
        self.edges: list[Edge] = []
        self.initial_nodes = initial_nodes
        self.iterations = iterations
        self.expand_count = expand_count
        self.iteration_nodes: dict[int, list[Node]] = {i: [] for i in range(self.iterations)}
        self.__current_iteration: int = 0
        self.__connection_manager: ConnectionManager = connection_manager_instance
        self.__concept_map: ConceptMap = ConceptMap("Untitled", [], [], [])
        self.__graph: nx.Graph = nx.DiGraph()
        
    def set_model_internals(self, primary_client_registry: str, collector_name: str) -> None:
        """ 
        This should be called to set the model internals before any operations.
        """
        self.cr = ClientRegistry()
        self.cr.set_primary(primary_client_registry)
        self.collector = Collector(name=collector_name)
        
    async def extract_metadata(self) -> None:
        """
        Extract metadata from the prompt and initialize the concept map.
        This will be used to generate the nodes.
        """
        # Placeholder for actual implementation of metadata extraction
        metadata = await ba.ExtractCondensedMetadata(self.prompt, {"collector": self.collector, "client_registry": self.cr})
        self.__graph.name = metadata.title
        self.__concept_map.title = metadata.title
        self.__concept_map.domains = metadata.domains
    
    async def generate_first_level(self) -> None:
        """
        Use the number of initial_nodes to generate higher level first layer of nodes of the concept map.
        These are root nodes, and they will branch out into more nodes in the next iterations.
        """
        # feed the number of initial nodes to the model to generate the first level of nodes
        first_level_concepts_stream = ba.stream.GenerateFirstLevelConcepts(
            self.prompt, 
            self.__concept_map.domains, 
            self.initial_nodes, {"collector": self.collector, "client_registry": self.cr})
        
        def callback(concept: str) -> None:
            node = Node(name=concept, data=NodeData(concept, 0, 0, NodeType.ROOT, datetime.now().isoformat()))
            self.add_node(node, None)
            self.broadcast(self.nodes)
            print(len(self.nodes))
        
        await collect_from_stream_list(first_level_concepts_stream, callback)
    
    def broadcast(self, content) -> None:
        print(content)
    
    def generate_iter_levels(self) -> None:
        """
        Generate the next levels of nodes based on the initial nodes.
        Each node will branch out into expand_count number of new nodes.
        """
        for i in range(self.iterations):
            pass  # Placeholder for actual implementation of generating nodes
    
    def expand_concept(self, concept_name: str) -> None:
        """
        Use the concept name to generate a new node and connect it to the existing concept map.
        This will be used to expand the concept map with new nodes based on the existing concepts.
        """
        pass

    def add_node(self, node: Node, parent: Node | None) -> None:
        
        self.__graph.add_node(node.id, data=node.data)
        
        if parent is None:
            if node not in self.nodes:
                self.nodes.append(node)
        else:
            if node in self.nodes:
                # Node exists, just connect parent and node
                edge = Edge(source=parent, target=node)
                self.edges.append(edge)
            else:
                # Node does not exist, add node and connect parent
                self.nodes.append(node)
                edge = Edge(source=parent, target=node)
                self.edges.append(edge)
                
    def get_concept_map(self) -> ConceptMap:
        return self.__concept_map
    
    def diff_concept_map(self, other: ConceptMap) -> tuple[list[Node], list[Edge]]:
        """
        Returns the nodes and edges that are in this concept map but not in the other.
        """
        new_nodes = [node for node in self.nodes if node not in other.nodes]
        new_edges = [edge for edge in self.edges if edge not in other.edges]
        return new_nodes, new_edges
    
    def get_graph(self) -> nx.Graph:
        """
        Returns the underlying graph representation of the concept map.
        """
        return self.__graph
    
    def view_graph(self) -> None:
        """
        Visualize the concept map using networkx and matplotlib, with node labels set to node.data.name.
        """
        import matplotlib.pyplot as plt
        import networkx as nx

        # Create a dictionary mapping nodes to their 'name' attributes
        labels = {node[0]: node[1]['data'].name for node in self.get_graph().nodes(data=True)}
        # can check existence like this...
        print('43262aef95ee1fad3ef3895fb2d23c394befd5e33da422615d794bc2dc5d56b3' in self.get_graph().nodes)
        
        # Compute layout and draw the graph
        pos = nx.spring_layout(self.__graph)
        nx.draw(self.__graph, pos, with_labels=True, labels=labels, node_size=700, node_color='lightblue', font_size=10, font_color='black')
        #plt.show()