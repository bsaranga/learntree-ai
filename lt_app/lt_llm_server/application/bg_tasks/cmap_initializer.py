import json
from application.models.events.create_node_event import CreateNodeEventPayload
from application.models.events.types.event_types import EventType
from application.models.graph.node import Node, NodeData
from application.models.events.types.message import Message, MessageType
from infrastructure.websockets.ConnectionManager import connection_manager_instance
from datetime import datetime, timezone

async def concept_map_initializer(client_id: str, prompt: str) -> None:
    """
    Initializes the concept map by extracting metadata from the prompt.
    """
    current_timestamp = datetime.now(timezone.utc).isoformat()
    
    message = Message(
        id = EventType.create_node,
        type = MessageType.event,
        payload = CreateNodeEventPayload(
            node=Node(
                id="root",
                name="Root Node",
                data=NodeData(
                    name="Root Node",
                    incoming=0,
                    outgoing=0,
                    timestamp=current_timestamp,
                    type="root",
                )),
            parentId=None,
        ),
        timestamp = datetime.now(timezone.utc)
    )
    
    await connection_manager_instance.send_to(client_id=client_id, message=json.dumps(message))