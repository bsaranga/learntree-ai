"""
Conversation DTOs for API request and response models.
"""
from typing import Optional

from pydantic import BaseModel


class InitializeRootConversationRequest(BaseModel):
    """Request body for initializing a root conversation."""
    initial_prompt: str


class AddMessageRequest(BaseModel):
    """Request body for adding a message to a conversation."""
    role: str  # "user" | "assistant" | "system"
    content: str
    metadata: Optional[dict] = None


class MessageResponse(BaseModel):
    """Response model for a conversation message."""
    id: str
    conversation_id: str
    role: str
    content: str
    sequence_number: int
    created_at: str


class ConversationResponse(BaseModel):
    """Response model for a conversation."""
    id: str
    concept_graph_id: str
    cg_node_id: Optional[str] = None
    type: str
    title: Optional[str] = None
    message_count: int
    created_at: str


class InitializeRootConversationResponse(BaseModel):
    """Response model for root conversation initialization."""
    conversation: ConversationResponse
    messages: list[MessageResponse]
    is_new: bool


class InitializeNodeConversationResponse(BaseModel):
    """Response model for node conversation initialization."""
    conversation: ConversationResponse
    messages: list[MessageResponse]
    is_new: bool


class RootChatRequest(BaseModel):
    """Request body for sending a chat message to root conversation with streaming response."""
    content: Optional[str] = None  # User message (None for auto-intro)
    wait_for_graph: bool = True  # Wait for graph init to complete


class NodeChatRequest(BaseModel):
    """Request body for sending a chat message to a node conversation with streaming response."""
    content: str  # User message (required for node chats)


class ChatOperationResponse(BaseModel):
    """Response model for chat operations that stream via WebSocket."""
    operation_id: str  # Track streaming via WebSocket
    conversation_id: str
    user_message_id: Optional[str] = None  # ID of saved user message (if content provided)
    assistant_message_id: str  # Pre-allocated ID for assistant response
    status: str = "processing"  # processing → streaming → complete
