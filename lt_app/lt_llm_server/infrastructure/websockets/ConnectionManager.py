# manager.py
import asyncio
from typing import Dict
from fastapi import HTTPException, WebSocket
from starlette.websockets import WebSocketState

class WebSocketConnectionManager:
    def __init__(self):
        # Map client_id -> WebSocket
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, client_id: str, websocket: WebSocket):
        """
        Accept a new WebSocket and store it under client_id.
        """
        await websocket.accept()
        self.active_connections[client_id] = websocket

    def disconnect(self, client_id: str):
        """
        Remove the WebSocket for client_id if present.
        """
        ws = self.active_connections.pop(client_id, None)
        if ws and ws.client_state == WebSocketState.CONNECTED:
            # Optionally close it gracefully
            asyncio.create_task(ws.close())

    async def send_to(self, client_id: str, message: str):
        """
        Send a text message to the given client_id.
        """
        ws = self.active_connections.get(client_id)
        if not ws or ws.client_state != WebSocketState.CONNECTED:
            raise HTTPException(status_code=500, detail="WebSocket not connected")
        await ws.send_text(message)

websocket_connection_manager_instance = WebSocketConnectionManager()