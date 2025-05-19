import json
from fastapi import WebSocketDisconnect
from fastapi import APIRouter, WebSocket

ws_router = APIRouter()

@ws_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    client_id = websocket.query_params.get("client_id")
    await websocket.accept()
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
    except Exception as e:
        print(f"Error: {e}")
        await websocket.close()