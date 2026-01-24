"""
Conversations router for managing conversation messages.
"""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.dependencies import (
    get_conversation_service,
    get_request_context,
    RequestContext,
)
from app.services.conversation_service import ConversationService


# ==================== REQUEST/RESPONSE MODELS ====================


class AddMessageRequest(BaseModel):
    """Request body for adding a message to a conversation."""
    role: str  # "user" | "assistant" | "system"
    content: str
    token_count: int = 0
    cited_node_ids: Optional[list[str]] = None
    confidence: Optional[str] = None  # "high" | "medium" | "low"
    metadata: Optional[dict] = None


class MessageResponse(BaseModel):
    """Response model for a conversation message."""
    id: str
    conversation_id: str
    role: str
    content: str
    sequence_number: int
    token_count: int
    cited_node_ids: Optional[list[str]] = None
    confidence: Optional[str] = None
    feedback: Optional[str] = None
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


# ==================== ROUTER ====================

router = APIRouter()


@router.post(
    "/{concept_graph_id}/messages",
    response_model=MessageResponse,
    summary="Add message to root conversation",
)
async def add_message_to_root_conversation(
    concept_graph_id: str,
    request: AddMessageRequest,
    request_ctx: RequestContext = Depends(get_request_context),
    conversation_service: ConversationService = Depends(get_conversation_service),
) -> MessageResponse:
    """
    Add a message to the root conversation of a concept graph.

    Creates the root conversation if it doesn't exist.
    """
    # Get or create root conversation
    conversation = await conversation_service.get_or_create_root_conversation(
        concept_graph_id
    )

    # Add the message
    message = await conversation_service.add_message(
        conversation_id=conversation.Id,
        role=request.role,
        content=request.content,
        token_count=request.token_count,
        cited_node_ids=request.cited_node_ids,
        confidence=request.confidence,
        metadata=request.metadata,
    )

    return MessageResponse(
        id=message.Id,
        conversation_id=message.ConversationId,
        role=message.Role,
        content=message.Content,
        sequence_number=message.SequenceNumber,
        token_count=message.TokenCount,
        cited_node_ids=message.CitedNodeIds,
        confidence=message.Confidence,
        feedback=message.Feedback,
        created_at=message.CreatedAt.isoformat(),
    )


@router.post(
    "/{concept_graph_id}/nodes/{cg_node_id}/messages",
    response_model=MessageResponse,
    summary="Add message to node conversation",
)
async def add_message_to_node_conversation(
    concept_graph_id: str,
    cg_node_id: str,
    request: AddMessageRequest,
    node_title: Optional[str] = None,
    request_ctx: RequestContext = Depends(get_request_context),
    conversation_service: ConversationService = Depends(get_conversation_service),
) -> MessageResponse:
    """
    Add a message to a node-specific conversation.

    Creates the node conversation if it doesn't exist.

    Args:
        concept_graph_id: The concept graph ID
        cg_node_id: The node ID within the concept graph
        request: The message to add
        node_title: Optional title for the conversation (used when creating)
    """
    # Get or create node conversation
    conversation = await conversation_service.get_or_create_node_conversation(
        concept_graph_id=concept_graph_id,
        cg_node_id=cg_node_id,
        title=node_title,
    )

    # Add the message
    message = await conversation_service.add_message(
        conversation_id=conversation.Id,
        role=request.role,
        content=request.content,
        token_count=request.token_count,
        cited_node_ids=request.cited_node_ids,
        confidence=request.confidence,
        metadata=request.metadata,
    )

    return MessageResponse(
        id=message.Id,
        conversation_id=message.ConversationId,
        role=message.Role,
        content=message.Content,
        sequence_number=message.SequenceNumber,
        token_count=message.TokenCount,
        cited_node_ids=message.CitedNodeIds,
        confidence=message.Confidence,
        feedback=message.Feedback,
        created_at=message.CreatedAt.isoformat(),
    )
