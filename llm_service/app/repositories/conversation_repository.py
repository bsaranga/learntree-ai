"""
Repository for Conversations database operations.

Handles CRUD operations for Conversations and ConversationMessages tables.
"""
import json
from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4

from app.core.database import execute_query, execute_query_one, execute_write
from app.models.entities import Conversation, ConversationMessage


class ConversationRepository:
    """
    Repository for Conversation and ConversationMessage data access operations.
    """

    # ==================== CONVERSATION OPERATIONS ====================

    async def get_conversation_by_id(self, conversation_id: str) -> Optional[Conversation]:
        """
        Fetch a conversation by its ID.

        Args:
            conversation_id: The ID of the conversation to fetch

        Returns:
            The Conversation entity or None if not found
        """
        row = await execute_query_one(
            '''
            SELECT "Id", "ConceptGraphId", "CgNodeId", "Type", "Title", "Summary",
                   "MessageCount", "LastMessageAt", "CreatedAt", "UpdatedAt"
            FROM "Conversations"
            WHERE "Id" = %s
            ''',
            (conversation_id,)
        )
        if row is None:
            return None
        return Conversation.from_db_row(row)

    async def get_root_conversation(self, concept_graph_id: str) -> Optional[Conversation]:
        """
        Get the root conversation for a concept graph.

        Args:
            concept_graph_id: The ID of the concept graph

        Returns:
            The root Conversation or None if not found
        """
        row = await execute_query_one(
            '''
            SELECT "Id", "ConceptGraphId", "CgNodeId", "Type", "Title", "Summary",
                   "MessageCount", "LastMessageAt", "CreatedAt", "UpdatedAt"
            FROM "Conversations"
            WHERE "ConceptGraphId" = %s AND "CgNodeId" IS NULL
            ''',
            (concept_graph_id,)
        )
        if row is None:
            return None
        return Conversation.from_db_row(row)

    async def get_node_conversation(
        self, concept_graph_id: str, cg_node_id: str
    ) -> Optional[Conversation]:
        """
        Get the conversation for a specific node.

        Args:
            concept_graph_id: The ID of the concept graph
            cg_node_id: The ID of the CG node

        Returns:
            The node Conversation or None if not found
        """
        row = await execute_query_one(
            '''
            SELECT "Id", "ConceptGraphId", "CgNodeId", "Type", "Title", "Summary",
                   "MessageCount", "LastMessageAt", "CreatedAt", "UpdatedAt"
            FROM "Conversations"
            WHERE "ConceptGraphId" = %s AND "CgNodeId" = %s
            ''',
            (concept_graph_id, cg_node_id)
        )
        if row is None:
            return None
        return Conversation.from_db_row(row)

    async def create_conversation(
        self,
        concept_graph_id: str,
        cg_node_id: Optional[str] = None,
        title: Optional[str] = None,
    ) -> Conversation:
        """
        Create a new conversation.

        Args:
            concept_graph_id: The ID of the concept graph
            cg_node_id: Optional node ID (None for root conversation)
            title: Optional title for the conversation

        Returns:
            The created Conversation entity
        """
        conversation_id = str(uuid4())
        conversation_type = "node" if cg_node_id else "root"
        now = datetime.now(timezone.utc)

        await execute_write(
            '''
            INSERT INTO "Conversations"
                ("Id", "ConceptGraphId", "CgNodeId", "Type", "Title", "MessageCount",
                 "CreatedAt", "UpdatedAt")
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ''',
            (conversation_id, concept_graph_id, cg_node_id, conversation_type,
             title, 0, now, now)
        )

        return Conversation(
            Id=conversation_id,
            ConceptGraphId=concept_graph_id,
            CgNodeId=cg_node_id,
            Type=conversation_type,
            Title=title,
            Summary=None,
            MessageCount=0,
            LastMessageAt=None,
            CreatedAt=now,
            UpdatedAt=now,
        )

    async def update_conversation_stats(
        self,
        conversation_id: str,
        message_count: int,
        last_message_at: datetime,
    ) -> None:
        """
        Update conversation statistics after adding a message.

        Args:
            conversation_id: The ID of the conversation
            message_count: New message count
            last_message_at: Timestamp of the last message
        """
        now = datetime.now(timezone.utc)
        await execute_write(
            '''
            UPDATE "Conversations"
            SET "MessageCount" = %s, "LastMessageAt" = %s, "UpdatedAt" = %s
            WHERE "Id" = %s
            ''',
            (message_count, last_message_at, now, conversation_id)
        )

    # ==================== MESSAGE OPERATIONS ====================

    async def get_next_sequence_number(self, conversation_id: str) -> int:
        """
        Get the next sequence number for a message in a conversation.

        Args:
            conversation_id: The ID of the conversation

        Returns:
            The next sequence number (0-indexed)
        """
        row = await execute_query_one(
            '''
            SELECT COALESCE(MAX("SequenceNumber"), -1) + 1 as next_seq
            FROM "ConversationMessages"
            WHERE "ConversationId" = %s
            ''',
            (conversation_id,)
        )
        return row["next_seq"] if row else 0

    async def create_message(
        self,
        conversation_id: str,
        role: str,
        content: str,
        sequence_number: int,
        metadata: Optional[dict] = None,
        message_id: Optional[str] = None,
    ) -> ConversationMessage:
        """
        Create a new message in a conversation.

        Args:
            conversation_id: The ID of the conversation
            role: Message role ("user", "assistant", "system")
            content: Message content
            sequence_number: Order within conversation
            metadata: Additional metadata
            message_id: Optional pre-allocated message ID

        Returns:
            The created ConversationMessage entity
        """
        message_id = message_id or str(uuid4())
        now = datetime.now(timezone.utc)

        # Serialize JSON fields
        metadata_json = json.dumps(metadata) if metadata else None

        await execute_write(
            '''
            INSERT INTO "ConversationMessages"
                ("Id", "ConversationId", "Role", "Content", "SequenceNumber",
                 "Metadata", "CreatedAt", "UpdatedAt")
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ''',
            (message_id, conversation_id, role, content, sequence_number,
             metadata_json, now, now)
        )

        return ConversationMessage(
            Id=message_id,
            ConversationId=conversation_id,
            Role=role,
            Content=content,
            SequenceNumber=sequence_number,
            Metadata=metadata,
            CreatedAt=now,
            UpdatedAt=now,
        )

    async def get_message_by_id(self, message_id: str) -> Optional[ConversationMessage]:
        """
        Fetch a message by its ID.

        Args:
            message_id: The ID of the message to fetch

        Returns:
            The ConversationMessage entity or None if not found
        """
        row = await execute_query_one(
            '''
            SELECT "Id", "ConversationId", "Role", "Content", "SequenceNumber",
                   "Metadata", "CreatedAt", "UpdatedAt"
            FROM "ConversationMessages"
            WHERE "Id" = %s
            ''',
            (message_id,)
        )
        if row is None:
            return None
        return ConversationMessage.from_db_row(row)

    async def get_conversation_messages(
        self, conversation_id: str
    ) -> list[ConversationMessage]:
        """
        Fetch all messages for a conversation, ordered by sequence number.

        Args:
            conversation_id: The ID of the conversation

        Returns:
            List of ConversationMessage entities ordered by sequence number
        """
        rows = await execute_query(
            '''
            SELECT "Id", "ConversationId", "Role", "Content", "SequenceNumber",
                   "Metadata", "CreatedAt", "UpdatedAt"
            FROM "ConversationMessages"
            WHERE "ConversationId" = %s
            ORDER BY "SequenceNumber" ASC
            ''',
            (conversation_id,)
        )
        return [ConversationMessage.from_db_row(row) for row in rows]


# Singleton instance
conversation_repository = ConversationRepository()
