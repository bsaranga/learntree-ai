from baml_py import Collector
from application.models.events.create_node_event import CreateNodeEventPayload
from application.models.events.status_event import StatusEventPayload
from application.models.events.types.event_types import EventType
from application.models.graph.graph_models import Edge, Node, NodeData, NodeType, ConceptMap
from application.models.events.types.message import Message, MessageType
from application.services.costing_service import CostingService
from infrastructure.websockets.ConnectionManager import WebSocketConnectionManager, websocket_connection_manager_instance
from datetime import datetime, timezone
from baml_client.async_client import b as ba
from baml_py import ClientRegistry
import hashlib

cr = ClientRegistry()
cr.set_primary("CustomGPT4_1")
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
    
    await websocket_connection_manager_instance.send_to(client_id=client_id, message=status_message.model_dump_json())
    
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
        
        await websocket_connection_manager_instance.send_to(client_id=client_id, message=message.model_dump_json())