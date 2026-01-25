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


# ==================== ROUTER ====================

router = APIRouter()


@router.post(
    "/{concept_graph_id}/root/initialize",
    response_model=InitializeRootConversationResponse,
    summary="Initialize root conversation",
)
async def initialize_root_conversation(
    concept_graph_id: str,
    request: InitializeRootConversationRequest,
    request_ctx: RequestContext = Depends(get_request_context),
    conversation_service: ConversationService = Depends(get_conversation_service),
) -> InitializeRootConversationResponse:
    """
    Initialize or retrieve the root conversation for a concept graph.

    This is an idempotent operation:
    - If no root conversation exists: creates it and adds the initial prompt as message seq=0
    - If root conversation exists: returns it with all existing messages

    The initial_prompt is only used when creating a new conversation.
    """
    result = await conversation_service.initialize_root_conversation(
        concept_graph_id=concept_graph_id,
        initial_prompt=request.initial_prompt,
    )

    return InitializeRootConversationResponse(
        conversation=ConversationResponse(
            id=result.conversation.Id,
            concept_graph_id=result.conversation.ConceptGraphId,
            cg_node_id=result.conversation.CgNodeId,
            type=result.conversation.Type,
            title=result.conversation.Title,
            message_count=result.conversation.MessageCount,
            created_at=result.conversation.CreatedAt.isoformat(),
        ),
        messages=[
            MessageResponse(
                id=msg.Id,
                conversation_id=msg.ConversationId,
                role=msg.Role,
                content=msg.Content,
                sequence_number=msg.SequenceNumber,
                created_at=msg.CreatedAt.isoformat(),
            )
            for msg in result.messages
        ],
        is_new=result.is_new,
    )


@router.post(
    "/{concept_graph_id}/nodes/{cg_node_id}/initialize",
    response_model=InitializeNodeConversationResponse,
    summary="Initialize node conversation",
)
async def initialize_node_conversation(
    concept_graph_id: str,
    cg_node_id: str,
    request_ctx: RequestContext = Depends(get_request_context),
    conversation_service: ConversationService = Depends(get_conversation_service),
) -> InitializeNodeConversationResponse:
    """
    Initialize or retrieve a conversation for a specific node.

    This is an idempotent operation:
    - If no node conversation exists: creates it (empty, no initial message)
    - If node conversation exists: returns it with all existing messages

    The conversation title is automatically set to the node name from the concept graph.
    """
    result = await conversation_service.initialize_node_conversation(
        concept_graph_id=concept_graph_id,
        cg_node_id=cg_node_id,
    )

    return InitializeNodeConversationResponse(
        conversation=ConversationResponse(
            id=result.conversation.Id,
            concept_graph_id=result.conversation.ConceptGraphId,
            cg_node_id=result.conversation.CgNodeId,
            type=result.conversation.Type,
            title=result.conversation.Title,
            message_count=result.conversation.MessageCount,
            created_at=result.conversation.CreatedAt.isoformat(),
        ),
        messages=[
            MessageResponse(
                id=msg.Id,
                conversation_id=msg.ConversationId,
                role=msg.Role,
                content=msg.Content,
                sequence_number=msg.SequenceNumber,
                created_at=msg.CreatedAt.isoformat(),
            )
            for msg in result.messages
        ],
        is_new=result.is_new,
    )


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
        metadata=request.metadata,
    )

    return MessageResponse(
        id=message.Id,
        conversation_id=message.ConversationId,
        role=message.Role,
        content=message.Content,
        sequence_number=message.SequenceNumber,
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
    request_ctx: RequestContext = Depends(get_request_context),
    conversation_service: ConversationService = Depends(get_conversation_service),
) -> MessageResponse:
    """
    Add a message to a node-specific conversation.

    Creates the node conversation if it doesn't exist. The conversation title
    is automatically set to the node name from the concept graph.

    Args:
        concept_graph_id: The concept graph ID
        cg_node_id: The node ID within the concept graph
        request: The message to add
    """
    # Get or create node conversation
    conversation = await conversation_service.get_or_create_node_conversation(
        concept_graph_id=concept_graph_id,
        cg_node_id=cg_node_id,
    )

    # Add the message
    message = await conversation_service.add_message(
        conversation_id=conversation.Id,
        role=request.role,
        content=request.content,
        metadata=request.metadata,
    )

    return MessageResponse(
        id=message.Id,
        conversation_id=message.ConversationId,
        role=message.Role,
        content=message.Content,
        sequence_number=message.SequenceNumber,
        created_at=message.CreatedAt.isoformat(),
    )
