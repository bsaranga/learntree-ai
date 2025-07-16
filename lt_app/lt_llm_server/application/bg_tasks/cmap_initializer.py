from baml_py import Collector
from application.models.events.create_node_event import CreateNodeEventPayload
from application.models.events.status_event import StatusEventPayload
from application.models.events.types.event_types import EventType
from application.models.graph.graph_models import Edge, Node, NodeData, NodeType
from application.models.events.types.message import Message, MessageType
from application.services.costing_service import CostingService
from infrastructure.websockets.ConnectionManager import ConnectionManager, connection_manager_instance
from datetime import datetime, timezone
from baml_client.async_client import b as ba
import hashlib
        
class ConceptMap:
    def __init__(self, nodes: list[Node], edges: list[Edge]) -> None:
        self.nodes: list[Node] = nodes
        self.edges: list[Edge] = edges

class ConceptMapGenerator:
    def __init__(self, prompt: str, initial_nodes: int, iterations: int, expand_count: int) -> None:
        self.prompt = prompt
        self.nodes: list[Node] = []
        self.edges: list[Edge] = []
        self.initial_nodes = initial_nodes
        self.iterations = iterations
        self.expand_count = expand_count
        self.iteration_nodes: dict[int, list[Node]] = {i: [] for i in range(self.iterations)}
        self.__connection_manager: ConnectionManager = connection_manager_instance
    
    def generate_first_level(self) -> None:
        """
        Use the number of initial_nodes to generate higher level first layer of nodes of the concept map.
        These are root nodes, and they will branch out into more nodes in the next iterations.
        """
        self.iterations -= 1  # Decrement iterations since this is the first level
        # use baml to generate the first level of nodes
    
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
        return ConceptMap(nodes=self.nodes, edges=self.edges)
    
    def diff_concept_map(self, other: ConceptMap) -> tuple[list[Node], list[Edge]]:
        """
        Returns the nodes and edges that are in this concept map but not in the other.
        """
        new_nodes = [node for node in self.nodes if node not in other.nodes]
        new_edges = [edge for edge in self.edges if edge not in other.edges]
        return new_nodes, new_edges
        

collector = Collector(name="bg_task_collector")

async def concept_map_initializer(model: str, client_id: str, prompt: str) -> None:
    """
    Initializes the concept map by extracting metadata from the prompt.
    """
    
    costing_service = CostingService(baml_collector=collector)
    
    status_message = Message(
        id=EventType.status,
        type=MessageType.status,
        payload=StatusEventPayload(
            status="initializing",
            message=f"Searching the web..."
        ),
        timestamp=datetime.now(timezone.utc)
    )
    
    """ search_queries = await ba.GenerateSearchQueries(prompt, 3, {
        "collector": collector,
    }) """
    
    await costing_service.record_usage(model=model, user_id=client_id)
    
    await connection_manager_instance.send_to(client_id=client_id, message=status_message.model_dump_json())
    
    current_timestamp = datetime.now(timezone.utc).isoformat()
    
    """
    Generate a bunch of nodes and send them to the client.
    Maintain a list of the generated nodes to aid in deduplication.
    The list will be added as context to the prompt, so that duplicate nodes can be avoided.
    """
    
    for i in range(100):
        print(f'generating...{i}')
        is_root = i == 0
        node_name = f"node {i}"
        node_id = hashlib.sha256(node_name.encode("utf-8")).hexdigest()
        message = Message(
            id=EventType.create_node,
            type=MessageType.event,
            payload=CreateNodeEventPayload(
                node=Node(
                    name=node_name,
                    data=NodeData(
                        name=node_name,
                        incoming=0,
                        outgoing=0,
                        timestamp=current_timestamp,
                        type=NodeType.ROOT if is_root else NodeType.LEAF,
                    )),
                parentId=None,
            ),
            timestamp=datetime.now(timezone.utc)
        )
        
        await connection_manager_instance.send_to(client_id=client_id, message=message.model_dump_json())