"""WebSocket endpoint for bi-directional real-time communication."""

import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from typing import Optional

from app.core.websocket_manager import get_websocket_manager
from app.services.schemas.websocket import (
    WSMessageType,
    WSConnected,
    WSPong,
    WSError,
    WSSubscribed,
    WSUnsubscribed,
)

logger = logging.getLogger(__name__)
router = APIRouter()


def get_header_value(websocket: WebSocket, header_name: str) -> Optional[str]:
    """Extract header value from WebSocket connection (case-insensitive)."""
    headers = dict(websocket.headers)
    # Try exact match first, then case-insensitive
    if header_name in headers:
        return headers[header_name]
    header_lower = header_name.lower()
    for key, value in headers.items():
        if key.lower() == header_lower:
            return value
    return None


@router.websocket("/ws/{client_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    client_id: str,
    token: Optional[str] = Query(None, description="Auth token (validated by proxy)"),
):
    """
    WebSocket endpoint for bi-directional communication.

    Security: This endpoint expects connections to come through the YARP proxy
    which validates the WebSocket token and adds X-User-Id/X-User-Email headers.
    Connections without these headers are rejected as unauthorized.

    The client_id should be a unique identifier for the client session.
    Only one connection is maintained per client_id. If a client connects
    with an existing client_id, the old connection is closed.
    """
    manager = get_websocket_manager()

    # Extract user identity headers set by the backend proxy
    user_id = get_header_value(websocket, "X-User-Id")
    user_email = get_header_value(websocket, "X-User-Email")

    # Require authenticated user (proxy must have validated the token)
    if not user_id:
        logger.warning(
            f"WebSocket connection rejected: Missing X-User-Id header for client {client_id}"
        )
        await websocket.close(code=4001, reason="Unauthorized: Missing user identity")
        return

    logger.info(
        f"WebSocket connection attempt: client_id={client_id}, user_id={user_id}, email={user_email}"
    )

    # Register connection with verified user identity
    if not await manager.connect(websocket, client_id, user_id):
        return

    # Send connection acknowledgment with user identity
    await manager.send_to_client(
        client_id, WSConnected(client_id=client_id, user_id=user_id)
    )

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
                # Subscription failed - either not connected or not authorized
                await manager.send_to_client(
                    client_id,
                    WSError(
                        code="subscription_denied",
                        message=f"Cannot subscribe to channel: {channel}",
                    ),
                )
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
