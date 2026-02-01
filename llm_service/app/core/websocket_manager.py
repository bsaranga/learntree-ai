"""WebSocket connection manager for bi-directional real-time communication."""

import asyncio
import logging
from typing import Optional
from fastapi import WebSocket
from datetime import datetime

from app.services.schemas.websocket import WSMessageBase

logger = logging.getLogger(__name__)


class ConnectionInfo:
    """Metadata about a WebSocket connection."""

    def __init__(self, websocket: WebSocket, client_id: str, user_id: str):
        self.websocket = websocket
        self.client_id = client_id
        self.user_id = user_id
        self.connected_at = datetime.utcnow()
        self.last_activity = datetime.utcnow()
        self.subscriptions: set[str] = set()

    def update_activity(self):
        """Update the last activity timestamp."""
        self.last_activity = datetime.utcnow()


class WebSocketManager:
    """
    Singleton manager for WebSocket connections.

    Provides a global interface for managing connections and sending messages
    from anywhere in the application. Maintains only one connection per client.
    """

    _instance: Optional["WebSocketManager"] = None
    _lock = asyncio.Lock()

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return

        self._connections: dict[str, ConnectionInfo] = {}
        self._channel_subscribers: dict[str, set[str]] = {}  # channel → client_ids
        self._connection_lock = asyncio.Lock()
        self._initialized = True

        logger.info("WebSocketManager initialized")

    async def connect(self, websocket: WebSocket, client_id: str, user_id: str) -> bool:
        """
        Register a new WebSocket connection.

        If a connection already exists for this client_id, the old connection
        is closed and replaced with the new one (single connection per client).

        Args:
            websocket: The WebSocket connection
            client_id: Unique identifier for the client session
            user_id: Authenticated user ID from the X-User-Id header

        Returns True if connection was successful.
        """
        async with self._connection_lock:
            # Close existing connection if present (enforce single connection)
            if client_id in self._connections:
                old_conn = self._connections[client_id]
                logger.info(f"Replacing existing connection for client {client_id} (user: {user_id})")
                try:
                    await old_conn.websocket.close(
                        code=1000, reason="New connection established"
                    )
                except Exception:
                    pass  # Connection might already be closed

            # Accept and register new connection
            try:
                await websocket.accept()
                self._connections[client_id] = ConnectionInfo(websocket, client_id, user_id)
                logger.info(
                    f"Client {client_id} (user: {user_id}) connected. Total connections: {len(self._connections)}"
                )
                return True
            except Exception as e:
                logger.error(f"Failed to accept connection for client {client_id}: {e}")
                return False

    async def disconnect(self, client_id: str):
        """Remove a client connection and clean up subscriptions."""
        async with self._connection_lock:
            if client_id in self._connections:
                conn = self._connections[client_id]

                # Remove from all channel subscriptions
                for channel in conn.subscriptions.copy():
                    if channel in self._channel_subscribers:
                        self._channel_subscribers[channel].discard(client_id)
                        if not self._channel_subscribers[channel]:
                            del self._channel_subscribers[channel]

                del self._connections[client_id]
                logger.info(
                    f"Client {client_id} disconnected. Total connections: {len(self._connections)}"
                )

    def _is_channel_authorized(self, conn: ConnectionInfo, channel: str) -> bool:
        """
        Check if a connection is authorized to subscribe to a channel.

        Authorization rules:
        - user:{id} channels: Only the matching authenticated user can subscribe
        - Other channels: Allowed (resource ownership should be validated at message send time)

        Returns True if authorized, False otherwise.
        """
        if channel.startswith("user:"):
            # Extract user ID from channel name (e.g., "user:abc123" -> "abc123")
            channel_user_id = channel.split(":", 1)[1] if ":" in channel else None
            if channel_user_id != conn.user_id:
                logger.warning(
                    f"Unauthorized channel subscription attempt: client={conn.client_id}, "
                    f"user={conn.user_id}, channel={channel}"
                )
                return False
        return True

    async def subscribe(self, client_id: str, channel: str) -> bool:
        """
        Subscribe a client to a channel for targeted messages.

        Returns False if client is not connected or not authorized for the channel.
        """
        async with self._connection_lock:
            if client_id not in self._connections:
                return False

            conn = self._connections[client_id]

            # Check authorization for user-specific channels
            if not self._is_channel_authorized(conn, channel):
                return False

            conn.subscriptions.add(channel)

            if channel not in self._channel_subscribers:
                self._channel_subscribers[channel] = set()
            self._channel_subscribers[channel].add(client_id)

            logger.debug(f"Client {client_id} (user: {conn.user_id}) subscribed to channel {channel}")
            return True

    async def unsubscribe(self, client_id: str, channel: str) -> bool:
        """Unsubscribe a client from a channel."""
        async with self._connection_lock:
            if client_id not in self._connections:
                return False

            self._connections[client_id].subscriptions.discard(channel)

            if channel in self._channel_subscribers:
                self._channel_subscribers[channel].discard(client_id)
                if not self._channel_subscribers[channel]:
                    del self._channel_subscribers[channel]

            logger.debug(f"Client {client_id} unsubscribed from channel {channel}")
            return True

    async def send_to_client(self, client_id: str, message: WSMessageBase) -> bool:
        """
        Send a message to a specific client.

        Returns True if message was sent successfully, False otherwise.
        """
        conn = self._connections.get(client_id)
        if not conn:
            logger.debug(f"Cannot send to client {client_id}: not connected")
            return False

        try:
            await conn.websocket.send_json(message.model_dump(mode="json"))
            conn.update_activity()
            return True
        except Exception as e:
            logger.error(f"Failed to send message to client {client_id}: {e}")
            # Connection is broken, clean up
            await self.disconnect(client_id)
            return False

    async def send_to_channel(self, channel: str, message: WSMessageBase) -> int:
        """
        Send a message to all clients subscribed to a channel.

        Returns the number of clients the message was successfully sent to.
        """
        subscribers = self._channel_subscribers.get(channel, set()).copy()
        if not subscribers:
            return 0

        sent_count = 0
        for client_id in subscribers:
            if await self.send_to_client(client_id, message):
                sent_count += 1

        return sent_count

    async def broadcast(self, message: WSMessageBase) -> int:
        """
        Send a message to all connected clients.

        Returns the number of clients the message was successfully sent to.
        """
        client_ids = list(self._connections.keys())
        sent_count = 0

        for client_id in client_ids:
            if await self.send_to_client(client_id, message):
                sent_count += 1

        return sent_count

    def is_connected(self, client_id: str) -> bool:
        """Check if a client is currently connected."""
        return client_id in self._connections

    def get_connection_count(self) -> int:
        """Get the total number of active connections."""
        return len(self._connections)

    def get_client_ids(self) -> list[str]:
        """Get a list of all connected client IDs."""
        return list(self._connections.keys())

    def get_channel_subscribers(self, channel: str) -> list[str]:
        """Get a list of client IDs subscribed to a channel."""
        return list(self._channel_subscribers.get(channel, set()))

    def get_client_subscriptions(self, client_id: str) -> list[str]:
        """Get a list of channels a client is subscribed to."""
        conn = self._connections.get(client_id)
        if not conn:
            return []
        return list(conn.subscriptions)

    def get_user_id(self, client_id: str) -> Optional[str]:
        """Get the authenticated user ID for a client connection."""
        conn = self._connections.get(client_id)
        if not conn:
            return None
        return conn.user_id

    def get_connection_info(self, client_id: str) -> Optional[ConnectionInfo]:
        """Get the full connection info for a client."""
        return self._connections.get(client_id)


# Global instance accessor
def get_websocket_manager() -> WebSocketManager:
    """Get the global WebSocketManager singleton instance."""
    return WebSocketManager()
