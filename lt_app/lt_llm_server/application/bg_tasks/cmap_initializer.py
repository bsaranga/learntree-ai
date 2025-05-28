import json
from application.dtos.events.create_node import CreateNodeEvent, Data, EventType, Node, Type
from infrastructure.websockets.ConnectionManager import connection_manager_instance
from datetime import datetime, timezone
async def concept_map_initializer(client_id: str, prompt: str) -> None:
    """
    Initializes the concept map by extracting metadata from the prompt.
    """
    current_timestamp = datetime.now(timezone.utc).isoformat()

    event = CreateNodeEvent(
        eventType=EventType.create_node, 
        timestamp=current_timestamp,
        node=Node(
            id="9sd9f8yshdif", 
            data=Data(
                name="hello world", 
                incoming=1, 
                outgoing=0, 
                type=Type.static_root, 
                timestamp=current_timestamp
            )
        ), 
        parentId=None
    )
    
    message = {
        "type": "event",
        "event_id": EventType.create_node.value,
        "payload": event.model_dump_json(),
    }
    
    await connection_manager_instance.send_to(client_id=client_id, message=json.dumps(message))