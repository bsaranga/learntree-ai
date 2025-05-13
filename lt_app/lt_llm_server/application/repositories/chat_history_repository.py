"""
Repository for managing chat history records in the database.
"""

import logging
from typing import Any, List
from uuid import UUID
from psycopg import Cursor, Error
from application.dtos.request.chat_history import ChatHistoryDTO, Sender
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
import json


class ChatHistoryRowFactory:
    """
    Converts database rows into ChatHistoryDTO instances.
    """
    def __init__(self, cursor: Cursor[Any]):
        if cursor.description is not None:
            self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Any) -> ChatHistoryDTO:
        data = dict(zip(self.fields, values))
        return ChatHistoryDTO(
            conversation_id=data['conversation_id'],
            concept_map_id=data['concept_map_id'],
            sender=Sender(data['sender']),
            message=data['message'],
            timestamp=data['timestamp'],
            metadata=data['metadata'] if data['metadata'] is not None else None
        )


class ChatHistoryRepository:
    """
    Handles saving and retrieving chat history entries.
    """

    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def save_chat_message(self, chat: ChatHistoryDTO):
        """Inserts a chat message into the database."""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """
                        INSERT INTO chat_history (
                            conversation_id,
                            concept_map_id,
                            sender,
                            message,
                            timestamp,
                            metadata
                        ) VALUES (%s, %s, %s, %s, %s, %s)
                        """,
                        (
                            str(chat.conversation_id),
                            chat.concept_map_id,
                            chat.sender.value,
                            chat.message,
                            chat.timestamp,
                            json.dumps(chat.metadata) if chat.metadata else None
                        )
                    )
            except Error as e:
                await conn.rollback()
                logging.error("Error saving chat message: %s", e)
                raise RuntimeError("Error saving chat message") from e

    async def get_chat_history_by_conversation_id(self, conversation_id: UUID) -> List[ChatHistoryDTO]:
        """Fetches all chat messages for a given conversation ID."""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=ChatHistoryRowFactory) as cur:
                    result = await cur.execute(
                        "SELECT * FROM chat_history WHERE conversation_id = %s ORDER BY timestamp ASC",
                        (str(conversation_id),)
                    )
                    return await result.fetchall()
            except Error as e:
                await conn.rollback()
                logging.error("Error fetching chat history: %s", e)
                raise RuntimeError("Error fetching chat history") from e
            
    async def get_chat_history_by_concept_map_id(self, concept_map_id: str) -> List[ChatHistoryDTO]:
        """Fetches all chat messages for a given concept map ID in chronological order."""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor(row_factory=ChatHistoryRowFactory) as cur:
                    result = await cur.execute(
                        "SELECT * FROM chat_history WHERE concept_map_id = %s ORDER BY timestamp ASC",
                        (concept_map_id,)
                    )
                    return await result.fetchall()
            except Error as e:
                await conn.rollback()
                logging.error("Error fetching chat history by concept map ID: %s", e)
                raise RuntimeError("Error fetching chat history by concept map ID") from e

    async def delete_chat_history_by_concept_map_id(self, concept_map_id: str):
        """Deletes all chat history records for a specific concept map."""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        "DELETE FROM chat_history WHERE concept_map_id = %s",
                        (concept_map_id,)
                    )
            except Error as e:
                await conn.rollback()
                logging.error("Error deleting chat history: %s", e)
                raise RuntimeError("Error deleting chat history") from e