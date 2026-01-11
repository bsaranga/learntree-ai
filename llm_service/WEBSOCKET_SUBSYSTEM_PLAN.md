# WebSocket Subsystem Implementation Plan

## Overview

This document outlines the implementation plan for a bi-directional WebSocket communication subsystem for the LearnTree AI LLM Service. The subsystem will enable real-time updates to be pushed from anywhere in the application to connected web clients.

## Goals

1. **Single Connection Per Client**: Maintain exactly one WebSocket connection per client session
2. **Bi-directional Communication**: Support both server-to-client pushes and client-to-server messages
3. **Global Accessibility**: Allow any part of the application to send updates to specific clients
4. **Connection Management**: Handle connection lifecycle (connect, disconnect, reconnect scenarios)
5. **Type Safety**: Use Pydantic models for message validation
6. **Scalability**: Design for potential multi-instance deployment (future consideration)

## Architecture

### High-Level Design

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FastAPI Application                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │
│  │   Routes    │  │  Services   │  │   Agents    │                     │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘                     │
│         │                │                │                             │
│         └────────────────┼────────────────┘                             │
│                          │                                              │
│                          ▼                                              │
│         ┌────────────────────────────────────┐                         │
│         │     WebSocket Manager (Singleton)   │                         │
│         │  ┌──────────────────────────────┐  │                         │
│         │  │   Connection Registry        │  │                         │
│         │  │   (client_id → WebSocket)    │  │                         │
│         │  └──────────────────────────────┘  │                         │
│         │  ┌──────────────────────────────┐  │                         │
│         │  │   Message Queue (per client) │  │                         │
│         │  └──────────────────────────────┘  │                         │
│         └────────────────────────────────────┘                         │
│                          │                                              │
└──────────────────────────┼──────────────────────────────────────────────┘
                           │
                           ▼
               ┌───────────────────────┐
               │   WebSocket Endpoint  │
               │   /api/llm/ws/{id}    │
               └───────────────────────┘
                           │
                           ▼
               ┌───────────────────────┐
               │     Web Clients       │
               │     (Browsers)        │
               └───────────────────────┘
```

### Components

#### 1. WebSocket Manager (`app/core/websocket_manager.py`)

A singleton class that manages all WebSocket connections and provides a global interface for sending messages.

**Responsibilities:**
- Maintain a registry of active connections (keyed by client/user ID)
- Handle connection/disconnection events
- Provide methods to send messages to specific clients or broadcast
- Queue messages for disconnected clients (optional, with TTL)
- Thread-safe operations using asyncio locks

#### 2. WebSocket Models (`app/schemas/websocket.py`)

Pydantic models for type-safe message handling.

**Message Types:**
- `WSMessage`: Base message envelope with type discriminator
- `WSNotification`: General notifications (info, warning, error)
- `WSProgress`: Progress updates for long-running operations
- `WSDataUpdate`: Real-time data updates
- `WSPing/WSPong`: Keep-alive messages

#### 3. WebSocket Route (`app/routes/websocket.py`)

FastAPI WebSocket endpoint that handles the connection lifecycle.

**Responsibilities:**
- Accept WebSocket connections
- Authenticate/identify clients
- Register connections with the manager
- Handle incoming messages
- Clean up on disconnect

#### 4. WebSocket Service (`app/services/websocket_service.py`)

High-level service for sending structured messages from anywhere in the application.

**Responsibilities:**
- Provide a clean API for other services to send updates
- Handle message serialization
- Manage message priorities (optional)

---

## Detailed Implementation

### 1. Message Types (`app/schemas/websocket.py`)

```python
from enum import Enum
from typing import Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class WSMessageType(str, Enum):
    """WebSocket message types"""
    # Server → Client
    NOTIFICATION = "notification"
    PROGRESS = "progress"
    DATA_UPDATE = "data_update"
    ERROR = "error"
    CONNECTED = "connected"

    # Client → Server
    SUBSCRIBE = "subscribe"
    UNSUBSCRIBE = "unsubscribe"
    PING = "ping"

    # Server → Client (responses)
    PONG = "pong"
    SUBSCRIBED = "subscribed"
    UNSUBSCRIBED = "unsubscribed"


class NotificationLevel(str, Enum):
    """Notification severity levels"""
    INFO = "info"
    SUCCESS = "success"
    WARNING = "warning"
    ERROR = "error"


class WSMessageBase(BaseModel):
    """Base message envelope"""
    type: WSMessageType
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    correlation_id: Optional[str] = None


class WSNotification(WSMessageBase):
    """Notification message"""
    type: WSMessageType = WSMessageType.NOTIFICATION
    level: NotificationLevel = NotificationLevel.INFO
    title: Optional[str] = None
    message: str


class WSProgress(WSMessageBase):
    """Progress update for long-running operations"""
    type: WSMessageType = WSMessageType.PROGRESS
    operation_id: str
    operation_name: str
    progress: float = Field(ge=0, le=100, description="Progress percentage")
    status: str = "in_progress"  # in_progress, completed, failed
    details: Optional[str] = None


class WSDataUpdate(WSMessageBase):
    """Real-time data update"""
    type: WSMessageType = WSMessageType.DATA_UPDATE
    resource_type: str  # e.g., "concept_map", "node", "edge"
    resource_id: str
    action: str  # "created", "updated", "deleted"
    data: Optional[dict[str, Any]] = None


class WSError(WSMessageBase):
    """Error message"""
    type: WSMessageType = WSMessageType.ERROR
    code: str
    message: str
    details: Optional[dict[str, Any]] = None


class WSConnected(WSMessageBase):
    """Connection established acknowledgment"""
    type: WSMessageType = WSMessageType.CONNECTED
    client_id: str
    server_time: datetime = Field(default_factory=datetime.utcnow)


class WSPong(WSMessageBase):
    """Pong response to client ping"""
    type: WSMessageType = WSMessageType.PONG


# Client → Server messages
class WSSubscribe(WSMessageBase):
    """Subscribe to a resource channel"""
    type: WSMessageType = WSMessageType.SUBSCRIBE
    channel: str  # e.g., "concept_map:123", "user:456"


class WSUnsubscribe(WSMessageBase):
    """Unsubscribe from a resource channel"""
    type: WSMessageType = WSMessageType.UNSUBSCRIBE
    channel: str


class WSPing(WSMessageBase):
    """Client ping for keep-alive"""
    type: WSMessageType = WSMessageType.PING
```

### 2. WebSocket Manager (`app/core/websocket_manager.py`)

```python
import asyncio
import logging
from typing import Optional
from fastapi import WebSocket
from datetime import datetime, timedelta

from app.schemas.websocket import WSMessageBase, WSMessageType

logger = logging.getLogger(__name__)


class ConnectionInfo:
    """Metadata about a WebSocket connection"""
    def __init__(self, websocket: WebSocket, client_id: str):
        self.websocket = websocket
        self.client_id = client_id
        self.connected_at = datetime.utcnow()
        self.last_activity = datetime.utcnow()
        self.subscriptions: set[str] = set()

    def update_activity(self):
        self.last_activity = datetime.utcnow()


class WebSocketManager:
    """
    Singleton manager for WebSocket connections.

    Provides a global interface for managing connections and sending messages
    from anywhere in the application.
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

    async def connect(self, websocket: WebSocket, client_id: str) -> bool:
        """
        Register a new WebSocket connection.

        If a connection already exists for this client_id, the old connection
        is closed and replaced with the new one.

        Returns True if connection was successful.
        """
        async with self._connection_lock:
            # Close existing connection if present
            if client_id in self._connections:
                old_conn = self._connections[client_id]
                logger.info(f"Replacing existing connection for client {client_id}")
                try:
                    await old_conn.websocket.close(code=1000, reason="New connection established")
                except Exception:
                    pass  # Connection might already be closed

            # Accept and register new connection
            try:
                await websocket.accept()
                self._connections[client_id] = ConnectionInfo(websocket, client_id)
                logger.info(f"Client {client_id} connected. Total connections: {len(self._connections)}")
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
                for channel in conn.subscriptions:
                    if channel in self._channel_subscribers:
                        self._channel_subscribers[channel].discard(client_id)
                        if not self._channel_subscribers[channel]:
                            del self._channel_subscribers[channel]

                del self._connections[client_id]
                logger.info(f"Client {client_id} disconnected. Total connections: {len(self._connections)}")

    async def subscribe(self, client_id: str, channel: str) -> bool:
        """Subscribe a client to a channel."""
        async with self._connection_lock:
            if client_id not in self._connections:
                return False

            self._connections[client_id].subscriptions.add(channel)

            if channel not in self._channel_subscribers:
                self._channel_subscribers[channel] = set()
            self._channel_subscribers[channel].add(client_id)

            logger.debug(f"Client {client_id} subscribed to channel {channel}")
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


# Global instance accessor
def get_websocket_manager() -> WebSocketManager:
    """Get the global WebSocketManager instance."""
    return WebSocketManager()
```

### 3. WebSocket Route (`app/routes/websocket.py`)

```python
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from typing import Optional

from app.core.websocket_manager import get_websocket_manager
from app.schemas.websocket import (
    WSMessageType,
    WSConnected,
    WSPong,
    WSError,
    WSSubscribe,
    WSUnsubscribe,
    WSMessageBase,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.websocket("/ws/{client_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    client_id: str,
    token: Optional[str] = Query(None, description="Optional auth token")
):
    """
    WebSocket endpoint for bi-directional communication.

    The client_id should be a unique identifier for the client session.
    For authenticated users, this could be the user_id or a session token.
    For anonymous users, it could be a client-generated UUID.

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
    await manager.send_to_client(
        client_id,
        WSConnected(client_id=client_id)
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
                WSError(code="internal_error", message="An unexpected error occurred")
            )
        except Exception:
            pass
    finally:
        await manager.disconnect(client_id)


async def handle_client_message(client_id: str, data: dict):
    """Process incoming messages from the client."""
    manager = get_websocket_manager()

    msg_type = data.get("type")

    if msg_type == WSMessageType.PING:
        await manager.send_to_client(client_id, WSPong())

    elif msg_type == WSMessageType.SUBSCRIBE:
        channel = data.get("channel")
        if channel:
            success = await manager.subscribe(client_id, channel)
            if success:
                await manager.send_to_client(
                    client_id,
                    WSMessageBase(type=WSMessageType.SUBSCRIBED)
                )

    elif msg_type == WSMessageType.UNSUBSCRIBE:
        channel = data.get("channel")
        if channel:
            success = await manager.unsubscribe(client_id, channel)
            if success:
                await manager.send_to_client(
                    client_id,
                    WSMessageBase(type=WSMessageType.UNSUBSCRIBED)
                )

    else:
        logger.warning(f"Unknown message type from client {client_id}: {msg_type}")
```

### 4. WebSocket Service (`app/services/websocket_service.py`)

```python
import logging
from typing import Any, Optional

from app.core.websocket_manager import get_websocket_manager
from app.schemas.websocket import (
    WSNotification,
    WSProgress,
    WSDataUpdate,
    WSError,
    NotificationLevel,
)

logger = logging.getLogger(__name__)


class WebSocketService:
    """
    High-level service for sending WebSocket messages.

    This service provides a clean API for other parts of the application
    to send real-time updates to connected clients.
    """

    def __init__(self):
        self._manager = get_websocket_manager()

    # -------------------------------------------------------------------------
    # Notification Methods
    # -------------------------------------------------------------------------

    async def notify(
        self,
        client_id: str,
        message: str,
        level: NotificationLevel = NotificationLevel.INFO,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a notification to a specific client."""
        notification = WSNotification(
            level=level,
            title=title,
            message=message,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, notification)

    async def notify_success(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a success notification."""
        return await self.notify(
            client_id, message, NotificationLevel.SUCCESS, title, correlation_id
        )

    async def notify_warning(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a warning notification."""
        return await self.notify(
            client_id, message, NotificationLevel.WARNING, title, correlation_id
        )

    async def notify_error(
        self,
        client_id: str,
        message: str,
        title: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send an error notification."""
        return await self.notify(
            client_id, message, NotificationLevel.ERROR, title, correlation_id
        )

    async def broadcast_notification(
        self,
        message: str,
        level: NotificationLevel = NotificationLevel.INFO,
        title: Optional[str] = None,
    ) -> int:
        """Broadcast a notification to all connected clients."""
        notification = WSNotification(level=level, title=title, message=message)
        return await self._manager.broadcast(notification)

    # -------------------------------------------------------------------------
    # Progress Methods
    # -------------------------------------------------------------------------

    async def send_progress(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        progress: float,
        status: str = "in_progress",
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a progress update for a long-running operation."""
        msg = WSProgress(
            operation_id=operation_id,
            operation_name=operation_name,
            progress=progress,
            status=status,
            details=details,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, msg)

    async def send_progress_complete(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Mark an operation as complete."""
        return await self.send_progress(
            client_id=client_id,
            operation_id=operation_id,
            operation_name=operation_name,
            progress=100,
            status="completed",
            details=details,
            correlation_id=correlation_id,
        )

    async def send_progress_failed(
        self,
        client_id: str,
        operation_id: str,
        operation_name: str,
        details: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Mark an operation as failed."""
        return await self.send_progress(
            client_id=client_id,
            operation_id=operation_id,
            operation_name=operation_name,
            progress=0,
            status="failed",
            details=details,
            correlation_id=correlation_id,
        )

    # -------------------------------------------------------------------------
    # Data Update Methods
    # -------------------------------------------------------------------------

    async def send_data_update(
        self,
        client_id: str,
        resource_type: str,
        resource_id: str,
        action: str,
        data: Optional[dict[str, Any]] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send a data update to a specific client."""
        msg = WSDataUpdate(
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            data=data,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, msg)

    async def broadcast_data_update(
        self,
        resource_type: str,
        resource_id: str,
        action: str,
        data: Optional[dict[str, Any]] = None,
    ) -> int:
        """Broadcast a data update to all connected clients."""
        msg = WSDataUpdate(
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            data=data,
        )
        return await self._manager.broadcast(msg)

    async def send_to_channel(
        self,
        channel: str,
        resource_type: str,
        resource_id: str,
        action: str,
        data: Optional[dict[str, Any]] = None,
    ) -> int:
        """Send a data update to all clients subscribed to a channel."""
        msg = WSDataUpdate(
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            data=data,
        )
        return await self._manager.send_to_channel(channel, msg)

    # -------------------------------------------------------------------------
    # Error Methods
    # -------------------------------------------------------------------------

    async def send_error(
        self,
        client_id: str,
        code: str,
        message: str,
        details: Optional[dict[str, Any]] = None,
        correlation_id: Optional[str] = None,
    ) -> bool:
        """Send an error message to a specific client."""
        msg = WSError(
            code=code,
            message=message,
            details=details,
            correlation_id=correlation_id,
        )
        return await self._manager.send_to_client(client_id, msg)

    # -------------------------------------------------------------------------
    # Utility Methods
    # -------------------------------------------------------------------------

    def is_client_connected(self, client_id: str) -> bool:
        """Check if a client is currently connected."""
        return self._manager.is_connected(client_id)

    def get_connection_count(self) -> int:
        """Get the total number of active connections."""
        return self._manager.get_connection_count()


# Dependency injection helper
def get_websocket_service() -> WebSocketService:
    """Get a WebSocketService instance."""
    return WebSocketService()
```

---

## Integration

### 1. Register the WebSocket Route

Update `main.py` to include the WebSocket router:

```python
from app.routes.websocket import router as websocket_router

# Add after other router includes
app.include_router(websocket_router, prefix="/api/llm", tags=["websocket"])
```

### 2. Usage in Existing Services

Example of using the WebSocket service in `ConceptMapService`:

```python
from app.services.websocket_service import get_websocket_service

class ConceptMapService:
    def __init__(self, ...):
        # ... existing init
        self.ws_service = get_websocket_service()

    async def expand_concept(self, concept_map_id: str, node_id: str, user_id: str, ...):
        # Send progress update at start
        await self.ws_service.send_progress(
            client_id=user_id,
            operation_id=f"expand_{concept_map_id}_{node_id}",
            operation_name="Expanding concept",
            progress=0,
            details="Starting expansion...",
        )

        # ... existing logic

        # Send completion notification
        await self.ws_service.send_progress_complete(
            client_id=user_id,
            operation_id=f"expand_{concept_map_id}_{node_id}",
            operation_name="Expanding concept",
            details="Expansion complete",
        )
```

### 3. Usage from Background Tasks

```python
from app.services.websocket_service import get_websocket_service

async def persist_subgraph_background(concept_map_id: str, user_id: str, data: dict):
    ws_service = get_websocket_service()

    try:
        # ... database operations

        # Notify client of completion
        await ws_service.send_data_update(
            client_id=user_id,
            resource_type="concept_map",
            resource_id=concept_map_id,
            action="updated",
            data={"status": "persisted"},
        )
    except Exception as e:
        await ws_service.notify_error(
            client_id=user_id,
            message=f"Failed to save concept map: {str(e)}",
            title="Save Error",
        )
```

---

## Client-Side Implementation (Frontend)

### JavaScript/TypeScript Client

```typescript
// lib/websocket.ts

export type WSMessageType =
  | 'notification'
  | 'progress'
  | 'data_update'
  | 'error'
  | 'connected'
  | 'pong'
  | 'subscribed'
  | 'unsubscribed';

export interface WSMessage {
  type: WSMessageType;
  timestamp: string;
  correlation_id?: string;
}

export interface WSNotification extends WSMessage {
  type: 'notification';
  level: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
}

export interface WSProgress extends WSMessage {
  type: 'progress';
  operation_id: string;
  operation_name: string;
  progress: number;
  status: 'in_progress' | 'completed' | 'failed';
  details?: string;
}

export interface WSDataUpdate extends WSMessage {
  type: 'data_update';
  resource_type: string;
  resource_id: string;
  action: 'created' | 'updated' | 'deleted';
  data?: Record<string, unknown>;
}

type MessageHandler = (message: WSMessage) => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private clientId: string;
  private url: string;
  private handlers: Map<WSMessageType, Set<MessageHandler>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private pingInterval: ReturnType<typeof setInterval> | null = null;

  constructor(baseUrl: string, clientId: string) {
    this.url = `${baseUrl}/api/llm/ws/${clientId}`;
    this.clientId = clientId;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          this.reconnectAttempts = 0;
          this.startPingInterval();
          resolve();
        };

        this.ws.onmessage = (event) => {
          const message = JSON.parse(event.data) as WSMessage;
          this.handleMessage(message);
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket closed:', event.code, event.reason);
          this.stopPingInterval();
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    this.stopPingInterval();
    if (this.ws) {
      this.ws.close(1000, 'Client disconnecting');
      this.ws = null;
    }
  }

  subscribe(channel: string): void {
    this.send({ type: 'subscribe', channel });
  }

  unsubscribe(channel: string): void {
    this.send({ type: 'unsubscribe', channel });
  }

  on(type: WSMessageType, handler: MessageHandler): () => void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)!.add(handler);

    // Return unsubscribe function
    return () => {
      this.handlers.get(type)?.delete(handler);
    };
  }

  private handleMessage(message: WSMessage): void {
    const handlers = this.handlers.get(message.type);
    if (handlers) {
      handlers.forEach(handler => handler(message));
    }
  }

  private send(data: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  private startPingInterval(): void {
    this.pingInterval = setInterval(() => {
      this.send({ type: 'ping' });
    }, 30000); // Ping every 30 seconds
  }

  private stopPingInterval(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);

    setTimeout(() => {
      this.connect().catch(console.error);
    }, delay);
  }
}

export { WebSocketClient };
```

### React Hook Example

```typescript
// hooks/useWebSocket.ts
import { useEffect, useRef, useCallback } from 'react';
import { WebSocketClient, WSMessage, WSMessageType } from '@/lib/websocket';

export function useWebSocket(clientId: string) {
  const clientRef = useRef<WebSocketClient | null>(null);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';
    const client = new WebSocketClient(wsUrl, clientId);
    clientRef.current = client;

    client.connect().catch(console.error);

    return () => {
      client.disconnect();
    };
  }, [clientId]);

  const subscribe = useCallback((type: WSMessageType, handler: (msg: WSMessage) => void) => {
    return clientRef.current?.on(type, handler) ?? (() => {});
  }, []);

  const subscribeToChannel = useCallback((channel: string) => {
    clientRef.current?.subscribe(channel);
  }, []);

  const unsubscribeFromChannel = useCallback((channel: string) => {
    clientRef.current?.unsubscribe(channel);
  }, []);

  return { subscribe, subscribeToChannel, unsubscribeFromChannel };
}
```

---

## File Structure

After implementation, the new files will be:

```
llm_service/
├── app/
│   ├── core/
│   │   └── websocket_manager.py    # NEW: Connection manager singleton
│   ├── routes/
│   │   └── websocket.py            # NEW: WebSocket endpoint
│   ├── schemas/
│   │   └── websocket.py            # NEW: Message type definitions
│   └── services/
│       └── websocket_service.py    # NEW: High-level messaging service
└── main.py                          # MODIFIED: Include WebSocket router
```

---

## Implementation Order

1. **Phase 1: Core Infrastructure**
   - Create `app/schemas/websocket.py` (message types)
   - Create `app/core/websocket_manager.py` (connection manager)

2. **Phase 2: API Layer**
   - Create `app/routes/websocket.py` (WebSocket endpoint)
   - Update `main.py` to include the router

3. **Phase 3: Service Layer**
   - Create `app/services/websocket_service.py` (high-level API)

4. **Phase 4: Integration**
   - Add WebSocket service usage to existing services
   - Test end-to-end connectivity

---

## Security Considerations

1. **Authentication**: The `token` query parameter can be used to validate client identity
2. **Rate Limiting**: Consider adding rate limits on incoming messages
3. **Message Validation**: All incoming messages are validated against Pydantic models
4. **Connection Limits**: Consider limiting connections per user/IP
5. **CORS**: WebSocket inherits CORS settings from the HTTP handshake

---

## Future Enhancements

1. **Redis Pub/Sub**: For multi-instance deployments, use Redis to broadcast messages across instances
2. **Message Persistence**: Queue messages for disconnected clients with TTL
3. **Heartbeat Monitoring**: Automatic detection and cleanup of stale connections
4. **Metrics**: Track connection counts, message rates, and latency
5. **Compression**: Enable WebSocket compression for large payloads

---

## Testing

### Manual Testing

1. Use a WebSocket client (e.g., `websocat`, Postman) to connect:
   ```bash
   websocat ws://localhost:8000/api/llm/ws/test-client-123
   ```

2. Send a ping message:
   ```json
   {"type": "ping"}
   ```

3. Should receive a pong response:
   ```json
   {"type": "pong", "timestamp": "2024-01-01T00:00:00Z"}
   ```

### Unit Tests

Create tests for:
- Connection management (connect, disconnect, replace)
- Message sending (to client, to channel, broadcast)
- Subscription management
- Error handling
