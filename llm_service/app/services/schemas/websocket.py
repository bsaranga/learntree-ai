"""WebSocket message schemas for bi-directional communication."""

from enum import Enum
from typing import Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class WSMessageType(str, Enum):
    """WebSocket message types."""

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

    # Server → Client (chat streaming)
    CHAT_STREAM_START = "chat_stream_start"
    CHAT_STREAM_CHUNK = "chat_stream_chunk"
    CHAT_STREAM_END = "chat_stream_end"
    CHAT_STREAM_ERROR = "chat_stream_error"


class NotificationLevel(str, Enum):
    """Notification severity levels."""

    INFO = "info"
    SUCCESS = "success"
    WARNING = "warning"
    ERROR = "error"


class WSMessageBase(BaseModel):
    """Base message envelope for all WebSocket messages."""

    type: WSMessageType
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    correlation_id: Optional[str] = None


class WSNotification(WSMessageBase):
    """Notification message for general alerts and updates."""

    type: WSMessageType = WSMessageType.NOTIFICATION
    level: NotificationLevel = NotificationLevel.INFO
    title: Optional[str] = None
    message: str


class WSProgress(WSMessageBase):
    """Progress update for long-running operations."""

    type: WSMessageType = WSMessageType.PROGRESS
    operation_id: str
    operation_name: str
    progress: float = Field(ge=0, le=100, description="Progress percentage")
    status: str = "in_progress"  # in_progress, completed, failed
    details: Optional[str] = None


class WSDataUpdate(WSMessageBase):
    """Real-time data update notification."""

    type: WSMessageType = WSMessageType.DATA_UPDATE
    resource_type: str  # e.g., "concept_graph", "node", "edge"
    resource_id: str
    action: str  # "created", "updated", "deleted"
    data: Optional[dict[str, Any]] = None


class WSError(WSMessageBase):
    """Error message for client-side error handling."""

    type: WSMessageType = WSMessageType.ERROR
    code: str
    message: str
    details: Optional[dict[str, Any]] = None


class WSConnected(WSMessageBase):
    """Connection established acknowledgment."""

    type: WSMessageType = WSMessageType.CONNECTED
    client_id: str
    user_id: str  # Authenticated user ID
    server_time: datetime = Field(default_factory=datetime.utcnow)


class WSPong(WSMessageBase):
    """Pong response to client ping for keep-alive."""

    type: WSMessageType = WSMessageType.PONG


class WSSubscribed(WSMessageBase):
    """Subscription confirmation."""

    type: WSMessageType = WSMessageType.SUBSCRIBED
    channel: str


class WSUnsubscribed(WSMessageBase):
    """Unsubscription confirmation."""

    type: WSMessageType = WSMessageType.UNSUBSCRIBED
    channel: str


# Client → Server message models (for validation)
class WSSubscribe(WSMessageBase):
    """Subscribe to a resource channel."""

    type: WSMessageType = WSMessageType.SUBSCRIBE
    channel: str  # e.g., "concept_graph:123", "user:456"


class WSUnsubscribe(WSMessageBase):
    """Unsubscribe from a resource channel."""

    type: WSMessageType = WSMessageType.UNSUBSCRIBE
    channel: str


class WSPing(WSMessageBase):
    """Client ping for keep-alive."""

    type: WSMessageType = WSMessageType.PING


# Chat Streaming Messages (Server → Client)
class WSChatStreamStart(WSMessageBase):
    """Signals the start of a streaming chat response."""

    type: WSMessageType = WSMessageType.CHAT_STREAM_START
    operation_id: str
    conversation_id: str
    message_id: str  # Pre-allocated ID for the assistant message


class WSChatStreamChunk(WSMessageBase):
    """A chunk/token of the streaming chat response."""

    type: WSMessageType = WSMessageType.CHAT_STREAM_CHUNK
    operation_id: str
    content: str  # Token or partial content
    sequence: int  # Chunk sequence number for ordering/deduplication


class WSChatStreamEnd(WSMessageBase):
    """Signals completion of a streaming chat response."""

    type: WSMessageType = WSMessageType.CHAT_STREAM_END
    operation_id: str
    message_id: str
    final_content: str  # Complete message content


class WSChatStreamError(WSMessageBase):
    """Error during chat streaming."""

    type: WSMessageType = WSMessageType.CHAT_STREAM_ERROR
    operation_id: str
    code: str  # "timeout", "llm_error", "internal_error"
    message: str
    recoverable: bool = False  # Can the operation be retried?
