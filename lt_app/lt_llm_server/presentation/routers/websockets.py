import json
from fastapi import WebSocketDisconnect
from fastapi import APIRouter, WebSocket
from infrastructure.websockets.ConnectionManager import websocket_connection_manager_instance

ws_router = APIRouter()

@ws_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    client_id = websocket.query_params.get("client_id")
    
    if client_id is None:
        await websocket.close()
        raise ValueError("client_id is required")
    
    await websocket_connection_manager_instance.connect(client_id, websocket)
    
    print(f"Client {client_id} connected")
    try:
        while True:
            data = await websocket.receive_text()
            
            parsed_data = json.loads(data)
            
            if (parsed_data['type'] == "ping"):
                pong = json.dumps({ "type": "pong"})
                await websocket.send_text(pong)
            elif (parsed_data['type'] == "message"):
                message = parsed_data['content']
                print(f"Received message from {client_id}: {message}")
                # Echo the message back to the client
                await websocket.send_text(f"Echo: {message}")
            
    except WebSocketDisconnect:
        print(f"Client {client_id} disconnected")
        websocket_connection_manager_instance.disconnect(client_id)
    except json.JSONDecodeError:
        print(f"Invalid JSON received from {client_id}")
        websocket_connection_manager_instance.disconnect(client_id)
    except Exception as e:
        print(f"Error: {e}")
        websocket_connection_manager_instance.disconnect(client_id)