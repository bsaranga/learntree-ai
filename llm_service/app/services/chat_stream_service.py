"""
Chat streaming service for handling LLM conversation responses via WebSocket.

This service coordinates between:
- OperationRegistry: for waiting on graph initialization
- ConversationService: for message persistence
- WebSocketManager: for streaming tokens to clients
- BAML: for LLM calls
"""

import asyncio
import logging
import uuid
from dataclasses import dataclass
from typing import List, Optional

from baml_client.async_client import b
from baml_client.types import (
    InitialWebSearch,
    Message as BAMLMessage,
    RootConversationInput,
    SubGraphContext,
    NodeConversationInput,
    NodeContext,
)

from app.core.operation_registry import get_operation_registry, OperationRegistry
from app.core.websocket_manager import get_websocket_manager, WebSocketManager
from app.models.entities import ConversationMessage
from app.repositories.concept_graph_repository import concept_graph_repository, ConceptGraphRepository
from app.repositories.conversation_repository import conversation_repository, ConversationRepository
from app.services.websocket_service import get_websocket_service, WebSocketService
from app.services.web_search import WebSearchService
from app.services.schemas.websocket import (
    WSChatStreamStart,
    WSChatStreamChunk,
    WSChatStreamEnd,
    WSChatStreamError,
)

logger = logging.getLogger(__name__)


@dataclass
class ChatOperationResult:
    """Result of initiating a chat operation."""
    operation_id: str
    conversation_id: str
    user_message_id: Optional[str]
    assistant_message_id: str


class ChatStreamService:
    """
    Service for streaming chat responses via WebSocket.

    Handles:
    - Root conversation responses (with optional wait for graph init)
    - Node conversation responses
    - Token-by-token streaming via WebSocket
    - Message persistence
    """

    def __init__(
        self,
        operation_registry: Optional[OperationRegistry] = None,
        ws_manager: Optional[WebSocketManager] = None,
        ws_service: Optional[WebSocketService] = None,
        web_search_service: Optional[WebSearchService] = None,
        cg_repository: Optional[ConceptGraphRepository] = None,
        conv_repository: Optional[ConversationRepository] = None,
    ):
        self._operation_registry = operation_registry or get_operation_registry()
        self._ws_manager = ws_manager or get_websocket_manager()
        self._ws_service = ws_service or get_websocket_service()
        self._web_search_service = web_search_service or WebSearchService()
        self._cg_repository = cg_repository or concept_graph_repository
        self._conv_repository = conv_repository or conversation_repository

    async def initiate_root_chat(
        self,
        client_id: str,
        concept_graph_id: str,
        conversation_id: str,
        user_content: Optional[str] = None,
        wait_for_graph: bool = True,
        graph_init_timeout: float = 30.0,
    ) -> ChatOperationResult:
        """
        Initiate a root chat response that will be streamed via WebSocket.

        This method:
        1. Creates user message if content provided
        2. Pre-allocates assistant message ID
        3. Spawns background task to handle streaming
        4. Returns immediately with operation tracking info

        Args:
            client_id: WebSocket client ID for streaming
            concept_graph_id: ID of the concept graph
            conversation_id: ID of the root conversation
            user_content: User message content (None for auto-intro)
            wait_for_graph: Whether to wait for graph init completion
            graph_init_timeout: Timeout for graph init wait

        Returns:
            ChatOperationResult with tracking information
        """
        operation_id = str(uuid.uuid4())
        assistant_message_id = str(uuid.uuid4())
        user_message_id = None

        # Save user message if provided
        if user_content:
            seq = await self._conv_repository.get_next_sequence_number(conversation_id)
            user_message = await self._conv_repository.create_message(
                conversation_id=conversation_id,
                role="user",
                content=user_content,
                sequence_number=seq,
            )
            user_message_id = user_message.Id

        # Spawn background task for streaming
        asyncio.create_task(
            self._stream_root_response(
                client_id=client_id,
                operation_id=operation_id,
                concept_graph_id=concept_graph_id,
                conversation_id=conversation_id,
                assistant_message_id=assistant_message_id,
                user_content=user_content,
                wait_for_graph=wait_for_graph,
                graph_init_timeout=graph_init_timeout,
            )
        )

        return ChatOperationResult(
            operation_id=operation_id,
            conversation_id=conversation_id,
            user_message_id=user_message_id,
            assistant_message_id=assistant_message_id,
        )

    async def initiate_node_chat(
        self,
        client_id: str,
        concept_graph_id: str,
        cg_node_id: str,
        conversation_id: str,
        user_content: str,
    ) -> ChatOperationResult:
        """
        Initiate a node chat response that will be streamed via WebSocket.

        Args:
            client_id: WebSocket client ID for streaming
            concept_graph_id: ID of the concept graph
            cg_node_id: ID of the node
            conversation_id: ID of the node conversation
            user_content: User message content

        Returns:
            ChatOperationResult with tracking information
        """
        operation_id = str(uuid.uuid4())
        assistant_message_id = str(uuid.uuid4())

        # Save user message
        seq = await self._conv_repository.get_next_sequence_number(conversation_id)
        user_message = await self._conv_repository.create_message(
            conversation_id=conversation_id,
            role="user",
            content=user_content,
            sequence_number=seq,
        )

        # Spawn background task for streaming
        asyncio.create_task(
            self._stream_node_response(
                client_id=client_id,
                operation_id=operation_id,
                concept_graph_id=concept_graph_id,
                cg_node_id=cg_node_id,
                conversation_id=conversation_id,
                assistant_message_id=assistant_message_id,
                user_content=user_content,
            )
        )

        return ChatOperationResult(
            operation_id=operation_id,
            conversation_id=conversation_id,
            user_message_id=user_message.Id,
            assistant_message_id=assistant_message_id,
        )

    # =========================================================================
    # Private: Root Conversation Streaming
    # =========================================================================

    async def _stream_root_response(
        self,
        client_id: str,
        operation_id: str,
        concept_graph_id: str,
        conversation_id: str,
        assistant_message_id: str,
        user_content: Optional[str],
        wait_for_graph: bool,
        graph_init_timeout: float,
    ):
        """Background task to stream root conversation response."""
        try:
            # Wait for graph init if needed
            relevant_concepts = []
            if wait_for_graph:
                success, result = await self._operation_registry.wait_for_operation(
                    f"graph_init:{concept_graph_id}",
                    timeout=graph_init_timeout,
                )
                if not success:
                    await self._send_error(
                        client_id, operation_id,
                        code="timeout",
                        message=f"Graph initialization timed out: {result}",
                        recoverable=True,
                    )
                    return
                relevant_concepts = result or []
            else:
                # Fetch root nodes from graph
                graph_data = await self._cg_repository.get_all_graph_data(concept_graph_id)
                if graph_data and graph_data.nodes:
                    relevant_concepts = [
                        n.name for n in graph_data.nodes
                        if n.data and n.data.type == "root"
                    ]

            # Get concept graph metadata
            concept_graph = await self._cg_repository.get_by_id(concept_graph_id)
            if not concept_graph:
                await self._send_error(
                    client_id, operation_id,
                    code="not_found",
                    message="Concept graph not found",
                    recoverable=False,
                )
                return

            # Build conversation history
            messages = await self._conv_repository.get_conversation_messages(conversation_id)
            history = self._build_baml_history(messages)

            # Generate web-search prompts
            web_search_queries = await b.GenerateSearchQueries(InitialWebSearch(
                root_concepts=relevant_concepts,
                field_tags=concept_graph.Metadata.field_tags,
                user_prompt=concept_graph.Metadata.user_prompt
            ))

            # Execute web searches concurrently
            snippets = await asyncio.gather(
                *[self._web_search_service.extract_ai_snippets(query, 5) for query in web_search_queries]
            )

            llm_context = "\n\n".join([snippet.get_llm_context() for snippet in snippets])

            # Build BAML input
            baml_input = RootConversationInput(
                user_prompt=concept_graph.Metadata.user_prompt,
                llm_context=llm_context,
                subgraph_context=SubGraphContext(
                    relevant_concepts=relevant_concepts,
                    field_tags=concept_graph.Metadata.field_tags or [],
                ),
                conversation_history=history,
                current_message=user_content,
            )

            # Stream LLM response
            await self._stream_llm_response(
                client_id=client_id,
                operation_id=operation_id,
                conversation_id=conversation_id,
                assistant_message_id=assistant_message_id,
                baml_func=b.stream.RootConversationResponse,
                baml_input=baml_input,
            )

        except Exception as e:
            logger.exception(f"Error in root chat streaming: {e}")
            await self._send_error(
                client_id, operation_id,
                code="internal_error",
                message=str(e),
                recoverable=False,
            )

    # =========================================================================
    # Private: Node Conversation Streaming
    # =========================================================================

    async def _stream_node_response(
        self,
        client_id: str,
        operation_id: str,
        concept_graph_id: str,
        cg_node_id: str,
        conversation_id: str,
        assistant_message_id: str,
        user_content: str,
    ):
        """Background task to stream node conversation response."""
        try:
            # Get node data
            node = await self._cg_repository.get_node_by_id(concept_graph_id, cg_node_id)
            if not node:
                await self._send_error(
                    client_id, operation_id,
                    code="not_found",
                    message="Node not found",
                    recoverable=False,
                )
                return

            # Get neighbors for context
            neighbors = await self._cg_repository.get_neighbors(
                concept_graph_id, cg_node_id, hops=1, direction="both"
            )

            # Categorize neighbors by edge direction
            # For simplicity, treat all as related for now
            # TODO: Implement proper parent/child detection based on edge direction
            neighbor_names = [n.name for n in neighbors if n.name != node.name]

            # Build node context
            node_context = NodeContext(
                peek_description=node.data.peek_description if node.data else None,
                parent_nodes=[],  # Would need edge direction info
                child_nodes=[],   # Would need edge direction info
                neighbors=neighbor_names,
            )

            # Build conversation history
            messages = await self._conv_repository.get_conversation_messages(conversation_id)
            history = self._build_baml_history(messages)

            # Build BAML input
            baml_input = NodeConversationInput(
                node_name=node.name,
                node_context=node_context,
                user_message=user_content,
                conversation_history=history,
            )

            # Stream LLM response
            await self._stream_llm_response(
                client_id=client_id,
                operation_id=operation_id,
                conversation_id=conversation_id,
                assistant_message_id=assistant_message_id,
                baml_func=b.stream.NodeConversationResponse,
                baml_input=baml_input,
            )

        except Exception as e:
            logger.exception(f"Error in node chat streaming: {e}")
            await self._send_error(
                client_id, operation_id,
                code="internal_error",
                message=str(e),
                recoverable=False,
            )

    # =========================================================================
    # Private: LLM Streaming Core
    # =========================================================================

    async def _stream_llm_response(
        self,
        client_id: str,
        operation_id: str,
        conversation_id: str,
        assistant_message_id: str,
        baml_func,
        baml_input,
    ):
        """Core method to stream LLM response tokens via WebSocket."""
        # Send stream start
        await self._ws_manager.send_to_client(
            client_id,
            WSChatStreamStart(
                operation_id=operation_id,
                conversation_id=conversation_id,
                message_id=assistant_message_id,
            ),
        )

        # Stream tokens
        full_content = ""
        sequence = 0

        try:
            stream = baml_func(baml_input)
            async for partial in stream:
                if partial:
                    # BAML returns the full content so far, extract the delta
                    delta = partial[len(full_content):]
                    if delta:
                        full_content = partial
                        await self._ws_manager.send_to_client(
                            client_id,
                            WSChatStreamChunk(
                                operation_id=operation_id,
                                content=delta,
                                sequence=sequence,
                            ),
                        )
                        sequence += 1

            # Get final response
            final_content = await stream.get_final_response()

        except Exception as e:
            logger.exception(f"LLM streaming error: {e}")
            await self._send_error(
                client_id, operation_id,
                code="llm_error",
                message=f"LLM streaming failed: {str(e)}",
                recoverable=True,
            )
            return

        # Persist assistant message
        seq = await self._conv_repository.get_next_sequence_number(conversation_id)
        await self._conv_repository.create_message(
            conversation_id=conversation_id,
            role="assistant",
            content=final_content,
            sequence_number=seq,
            message_id=assistant_message_id,
        )

        # Update conversation stats
        from datetime import datetime, timezone
        await self._conv_repository.update_conversation_stats(
            conversation_id=conversation_id,
            message_count=seq + 1,
            last_message_at=datetime.now(timezone.utc),
        )

        # Send stream end
        await self._ws_manager.send_to_client(
            client_id,
            WSChatStreamEnd(
                operation_id=operation_id,
                message_id=assistant_message_id,
                final_content=final_content,
            ),
        )

    # =========================================================================
    # Private: Helpers
    # =========================================================================

    def _build_baml_history(
        self, messages: List[ConversationMessage]
    ) -> List[BAMLMessage]:
        """Convert database messages to BAML Message format."""
        return [
            BAMLMessage(role=msg.Role, content=msg.Content)
            for msg in messages
            if msg.Role in ("user", "assistant")
        ]

    async def _send_error(
        self,
        client_id: str,
        operation_id: str,
        code: str,
        message: str,
        recoverable: bool,
    ):
        """Send error message to client."""
        await self._ws_manager.send_to_client(
            client_id,
            WSChatStreamError(
                operation_id=operation_id,
                code=code,
                message=message,
                recoverable=recoverable,
            ),
        )


# Singleton instance
_chat_stream_service: Optional[ChatStreamService] = None


def get_chat_stream_service() -> ChatStreamService:
    """Get the global ChatStreamService singleton instance."""
    global _chat_stream_service
    if _chat_stream_service is None:
        _chat_stream_service = ChatStreamService()
    return _chat_stream_service
