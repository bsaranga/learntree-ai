"""WebSocket endpoint for bi-directional real-time communication."""

import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from typing import Optional

from app.core.websocket_manager import get_websocket_manager
from app.schemas.websocket import (
    WSMessageType,
    WSConnected,
    WSPong,
    WSError,
    WSSubscribed,
    WSUnsubscribed,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.websocket("/ws/{client_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    client_id: str,
    token: Optional[str] = Query(None, description="Optional auth token"),
):
    """
    WebSocket endpoint for bi-directional communication.

    The client_id should be a unique identifier for the client session.
    For authenticated users, this could be the user_id or a session token.
    For anonymous users, it could be a client-generated UUID.

    Only one connection is maintained per client_id. If a client connects
    with an existing client_id, the old connection is closed.

    Optional token parameter can be used for authentication.
    """
    manager = get_websocket_manager()

    # TODO: Add authentication logic if needed
    # if token:
    #     if not await verify_token(token, client_id):
    #         await websocket.close(code=4001, reason="Unauthorized")
    #         return

    # Register connection
    if not await manager.connect(websocket, client_id):
        return

    # Send connection acknowledgment
    await manager.send_to_client(client_id, WSConnected(client_id=client_id))

    try:
        while True:
            # Receive and process messages from client
            data = await websocket.receive_json()
            await handle_client_message(client_id, data)

    except WebSocketDisconnect as e:
        logger.info(f"Client {client_id} disconnected: code={e.code}")
    except Exception as e:
        logger.error(f"WebSocket error for client {client_id}: {e}")
        try:
            await manager.send_to_client(
                client_id,
                WSError(code="internal_error", message="An unexpected error occurred"),
            )
        except Exception:
            pass
    finally:
        await manager.disconnect(client_id)


async def handle_client_message(client_id: str, data: dict):
    """Process incoming messages from the client."""
    manager = get_websocket_manager()

    msg_type = data.get("type")

    if msg_type == WSMessageType.PING.value:
        await manager.send_to_client(client_id, WSPong())

    elif msg_type == WSMessageType.SUBSCRIBE.value:
        channel = data.get("channel")
        if channel:
            success = await manager.subscribe(client_id, channel)
            if success:
                await manager.send_to_client(client_id, WSSubscribed(channel=channel))
        else:
            await manager.send_to_client(
                client_id,
                WSError(
                    code="invalid_request", message="Channel is required for subscribe"
                ),
            )

    elif msg_type == WSMessageType.UNSUBSCRIBE.value:
        channel = data.get("channel")
        if channel:
            success = await manager.unsubscribe(client_id, channel)
            if success:
                await manager.send_to_client(
                    client_id, WSUnsubscribed(channel=channel)
                )
        else:
            await manager.send_to_client(
                client_id,
                WSError(
                    code="invalid_request",
                    message="Channel is required for unsubscribe",
                ),
            )

    else:
        logger.warning(f"Unknown message type from client {client_id}: {msg_type}")
        await manager.send_to_client(
            client_id,
            WSError(code="unknown_message_type", message=f"Unknown message type: {msg_type}"),
        )
