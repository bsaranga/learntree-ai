"""
Conversation service for managing conversations and messages.

Handles business logic for the conversation subsystem.
"""
from typing import Optional

from app.models.entities import Conversation, ConversationMessage
from app.repositories.conversation_repository import conversation_repository
from app.repositories.concept_graph_repository import concept_graph_repository


class ConversationService:
    """
    Service for conversation operations.

    Manages creating conversations and adding messages.
    """

    def __init__(self):
        self.repository = conversation_repository
        self.concept_graph_repository = concept_graph_repository

    async def get_or_create_root_conversation(
        self, concept_graph_id: str
    ) -> Conversation:
        """
        Get or create the root conversation for a concept graph.

        Args:
            concept_graph_id: The ID of the concept graph

        Returns:
            The root Conversation (existing or newly created)
        """
        conversation = await self.repository.get_root_conversation(concept_graph_id)
        if conversation is None:
            conversation = await self.repository.create_conversation(
                concept_graph_id=concept_graph_id,
                cg_node_id=None,
            )
        return conversation

    async def get_or_create_node_conversation(
        self,
        concept_graph_id: str,
        cg_node_id: str,
    ) -> Conversation:
        """
        Get or create a conversation for a specific node.

        The conversation title is automatically set to the node name
        from the concept graph when creating a new conversation.

        Args:
            concept_graph_id: The ID of the concept graph
            cg_node_id: The ID of the CG node

        Returns:
            The node Conversation (existing or newly created)
        """
        conversation = await self.repository.get_node_conversation(
            concept_graph_id, cg_node_id
        )
        if conversation is None:
            # Look up the node name from the concept graph
            node = await self.concept_graph_repository.get_node_by_id(
                concept_graph_id, cg_node_id
            )
            title = node.name if node else None

            conversation = await self.repository.create_conversation(
                concept_graph_id=concept_graph_id,
                cg_node_id=cg_node_id,
                title=title,
            )
        return conversation

    async def add_message(
        self,
        conversation_id: str,
        role: str,
        content: str,
        metadata: Optional[dict] = None,
    ) -> ConversationMessage:
        """
        Add a message to a conversation.

        This method:
        1. Gets the next sequence number
        2. Creates the message
        3. Updates conversation statistics

        Args:
            conversation_id: The ID of the conversation
            role: Message role ("user", "assistant", "system")
            content: Message content
            metadata: Additional metadata

        Returns:
            The created ConversationMessage
        """
        # Get next sequence number
        sequence_number = await self.repository.get_next_sequence_number(conversation_id)

        # Create the message
        message = await self.repository.create_message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            sequence_number=sequence_number,
            metadata=metadata,
        )

        # Update conversation stats
        await self.repository.update_conversation_stats(
            conversation_id=conversation_id,
            message_count=sequence_number + 1,
            last_message_at=message.CreatedAt,
        )

        return message
