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
            
    except WebSocketDisconnect:
        print(f"Client {client_id} disconnected")
    except Exception as e:
        await websocket.close()