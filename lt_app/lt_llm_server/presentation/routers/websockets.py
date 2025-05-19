from fastapi import APIRouter, WebSocket
from fastapi import WebSocketDisconnect

ws_router = APIRouter()

@ws_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    client_id = websocket.query_params.get("client_id")
    await websocket.accept()
    print(f"Client {client_id} connected")
    try:
        while True:
            data = await websocket.receive_text()
            print(f"Client {client_id} sent: {data}")
            await websocket.send_text(f"Client {client_id} sent: {data}")
    except WebSocketDisconnect:
        print(f"Client {client_id} disconnected")
    except Exception as e:
        await websocket.close()