"""
Knowledge graph service for creating and storing knowledge graphs.
Uses BAML client to extract metadata and stores in the database.
"""
import hashlib
import json
from datetime import datetime, timezone
from typing import AsyncGenerator, List, Optional, Tuple, TypeVar

from fastapi import BackgroundTasks
from baml_py import Collector, Usage

from app.agents.tools.graph_tools import get_neighboring_nodes, trace_path
from app.core.database import execute_write
from baml_client.async_client import b
from baml_client.types import KnowledgeGraphMetadata, SubGraphDefinition
from app.models.entities import KnowledgeGraph
from app.repositories.knowledge_graph_repository import knowledge_graph_repository
from app.services.models.subgraph import ConceptNode, ConceptEdge, GraphData, NodeData, SubGraphChunk, SubGraphChunkCommand, SubGraphCommand, SubGraphCommands, NodeWithNeighbors
from app.services.websocket_service import WebSocketService

T = TypeVar('T')


async def yield_completed_items(stream) -> AsyncGenerator:
    """
    Yield completed items from a stream that progressively builds up a list.

    This function handles streams where partial data arrives incrementally,
    such as comma-separated strings being parsed into lists. It yields items
    only when they are "complete" (i.e., not the last item in the current chunk),
    holding back the last item until more data arrives or the stream ends.

    Example stream progression:
        ['A'] → ['A', 'B'] → ['A', 'B', 'C']
        Yields: A (when B arrives), B (when C arrives), C (when stream ends)

    Args:
        stream: An async iterable that yields progressively growing lists (or None)

    Yields:
        Individual completed items from the lists
    """
    yielded_count = 0
    current_list = None

    async for chunk in stream:
        if current_list is not None and len(current_list) > yielded_count + 1:
            # Yield newly completed items (all except the last incomplete one)
            newly_completed_count = len(current_list) - 1
            for i in range(yielded_count, newly_completed_count):
                yield current_list[i]
            yielded_count = newly_completed_count

        current_list = chunk

    # Yield remaining items from the final complete chunk
    if current_list is not None and yielded_count < len(current_list):
        for i in range(yielded_count, len(current_list)):
            yield current_list[i]


class KnowledgeGraphService:
    """
    Service for creating knowledge graphs with AI-generated metadata.

    Uses the BAML ExtractKnowledgeGraphMetadata function to generate:
    - A title for the knowledge graph
    - Field/discipline tags
    """

    def __init__(self):
        self.collector = Collector("knowledge_graph_metadata_collector")
        self.knowledge_graph_repository = knowledge_graph_repository

    async def extract_metadata(self, user_prompt: str) -> Tuple[KnowledgeGraphMetadata, Usage]:
        """
        Extract knowledge graph metadata from a user prompt using the BAML client.

        Args:
            user_prompt: The user's prompt describing what knowledge graph they want

        Returns:
            Tuple of (KnowledgeGraphMetadata, Usage) where:
            - KnowledgeGraphMetadata has knowledge_graph_title and field_tags
            - Usage contains input_tokens and output_tokens from the LLM call
        """
        self.collector.clear()

        metadata = await b.ExtractKnowledgeGraphMetadata(
            user_prompt=user_prompt,
            baml_options={"collector": self.collector}
        )

        return metadata, self.collector.usage

    async def create_knowledge_graph(
        self,
        knowledge_graph_id: str,
        user_id: str,
        user_prompt: str,
        metadata: KnowledgeGraphMetadata,
    ) -> KnowledgeGraph:
        """
        Create a new knowledge graph record in the database.

        Args:
            knowledge_graph_id: The client-generated ID for the knowledge graph
            user_id: The ID of the user creating the knowledge graph
            user_prompt: The original user prompt
            metadata: The extracted metadata from the BAML client

        Returns:
            The created KnowledgeGraph entity
        """
        now = datetime.now(timezone.utc)
        name = metadata.knowledge_graph_title or "Untitled Knowledge Graph"
        metadata_json = {
            "user_prompt": user_prompt,
            "field_tags": metadata.field_tags,
        }

        await execute_write(
            '''
            INSERT INTO "KnowledgeGraphs" ("Id", "Name", "Metadata", "UserId", "CreatedAt", "UpdatedAt")
            VALUES (%s, %s, %s, %s, %s, %s)
            ''',
            (knowledge_graph_id, name, json.dumps(metadata_json), user_id, now, now)
        )

        # Return the created entity
        from app.models.entities import KnowledgeGraphMetadata as KGMetadata
        return KnowledgeGraph(
            Id=knowledge_graph_id,
            Name=name,
            Metadata=KGMetadata(user_prompt=user_prompt, field_tags=metadata.field_tags),
            UserId=user_id,
            CreatedAt=now,
            UpdatedAt=now,
        )

    async def initialize_knowledge_graph(
        self,
        user_id: str,
        knowledge_graph_id: str,
        background_tasks: BackgroundTasks,
        collector: Collector,
    ) -> AsyncGenerator[str, None]:
        """
        Initialize a knowledge graph by streaming foundational concepts.

        This method:
        1. Streams foundational concepts to the frontend in real-time
        2. Schedules a background task to persist the concepts after streaming

        Args:
            user_id: The ID of the user requesting initialization
            knowledge_graph_id: The ID of the knowledge graph to initialize
            background_tasks: FastAPI BackgroundTasks for scheduling persistence
            collector: BAML Collector for tracking token usage

        Yields:
            Streamed JSON strings representing foundational concepts
        """
        # Fetch the knowledge graph from the database
        knowledge_graph = await self.knowledge_graph_repository.get_by_id(knowledge_graph_id)
        if not knowledge_graph:
            raise ValueError(f"Knowledge graph with ID {knowledge_graph_id} not found")

        if knowledge_graph.UserId != user_id:
            raise PermissionError("User does not have access to this knowledge graph")

        # Check if subgraph has already been initialized
        if await self.knowledge_graph_repository.has_subgraph(knowledge_graph_id):
            raise ValueError(f"Knowledge graph {knowledge_graph_id} has already been initialized")

        # Extract metadata fields
        metadata = knowledge_graph.Metadata
        user_prompt = metadata.user_prompt
        field_tags = metadata.field_tags

        collector.clear()

        init_stream = b.stream.InitializeSubGraph(
            SubGraphDefinition(
                user_prompt=user_prompt,
                field_tags=field_tags,
                number_of_root_concepts=5
            ),
            baml_options={"collector": collector}
        )

        # Collect commands for persistence
        root_nodes: list[ConceptNode] = []
        commands = SubGraphCommands()
        static_root = self._create_node("", "static_root")

        static_root_command = SubGraphChunkCommand(
            command=SubGraphCommand.ADD,
            chunk=SubGraphChunk(node=static_root, edge=None)
        )
        commands.add_command(static_root_command)
        yield static_root_command.model_dump_json() + "\n"

        # Yield completed concepts as they stream in
        async for concept in yield_completed_items(init_stream):
            node = self._create_node(concept, "root")
            root_nodes.append(node)
            edge = self._create_edge(static_root, node)
            add_command = SubGraphChunkCommand(
                command=SubGraphCommand.ADD,
                chunk=SubGraphChunk(node=node, edge=edge)
            )
            commands.add_command(add_command)
            yield add_command.model_dump_json() + "\n"

        # Schedule background task to persist commands
        background_tasks.add_task(
            self._persist_subgraph_task,
            knowledge_graph_id,
            commands,
        )

    async def expand_concept(
        self,
        user_id: str,
        knowledge_graph_id: str,
        concept_node: ConceptNode,
        background_tasks: BackgroundTasks,
        collector: Collector,
        ws_service: WebSocketService,
    ) -> AsyncGenerator[str, None]:
        """
        Expand a concept node by generating sub-concepts.

        This method:
        1. Loads the current node index for duplicate detection
        2. Streams sub-concepts from the BAML ExpandNode function
        3. For each sub-concept, checks if it already exists in the index:
           - If it exists: creates an "add edge" command linking to the existing node
           - If it's new: creates an "add node" command with the edge
        4. Schedules a background task to persist the new nodes and edges

        Args:
            user_id: The ID of the user requesting expansion
            knowledge_graph_id: The ID of the knowledge graph containing the concept
            concept_node: The ConceptNode object to expand
            background_tasks: FastAPI BackgroundTasks for scheduling persistence
            collector: BAML Collector for tracking token usage
            ws_service: WebSocketService for sending real-time updates to the client

        Yields:
            Streamed JSON strings representing SubGraphChunks (node + edge pairs)
        """
        # Fetch the knowledge graph from the database
        knowledge_graph = await self.knowledge_graph_repository.get_by_id(knowledge_graph_id)
        if not knowledge_graph:
            raise ValueError(f"Knowledge graph with ID {knowledge_graph_id} not found")

        if knowledge_graph.UserId != user_id:
            raise PermissionError("User does not have access to this knowledge graph")

        # Load the current node index for duplicate detection
        node_index = await self.knowledge_graph_repository.get_node_index_for_active_subgraph(knowledge_graph_id)

        collector.clear()

        path = await self._build_path_with_neighbors(concept_node.id, knowledge_graph_id)

        stream = b.stream.ExpandNode(
            concept=concept_node.name,
            baml_options={"collector": collector}
        )

        # Collect commands for persistence
        commands = SubGraphCommands()

        # Yield completed concepts as they stream in
        async for concept in yield_completed_items(stream):
            for cmd in self._process_expanded_concept(
                concept, concept_node, node_index, commands
            ):
                yield cmd

        # Schedule background task to persist commands
        background_tasks.add_task(
            self._persist_subgraph_task,
            knowledge_graph_id,
            commands,
        )

    async def peek_concept(
        self,
        user_id: str,
        knowledge_graph_id: str,
        concept_node: ConceptNode,
        collector: Collector,
    ) -> AsyncGenerator[str, None]:
        """
        Peek at a concept node by streaming a brief explanation.

        This method:
        1. Verifies the user has access to the knowledge graph
        2. Streams the explanation from the BAML PeekNode function

        Args:
            user_id: The ID of the user requesting the peek
            knowledge_graph_id: The ID of the knowledge graph containing the concept
            concept_node: The ConceptNode object to peek at
            collector: BAML Collector for tracking token usage

        Yields:
            Streamed strings representing the explanation content
        """
        # Fetch the knowledge graph from the database
        knowledge_graph = await self.knowledge_graph_repository.get_by_id(knowledge_graph_id)
        if not knowledge_graph:
            raise ValueError(f"Knowledge graph with ID {knowledge_graph_id} not found")

        if knowledge_graph.UserId != user_id:
            raise PermissionError("User does not have access to this knowledge graph")
        
        collector.clear()

        stream = b.stream.PeekNode(
            concept=concept_node.name,
            baml_options={"collector": collector}
        )

        async for chunk in stream:
            if chunk:
                yield chunk

    async def peek_edge(
        self,
        user_id: str,
        knowledge_graph_id: str,
        source_concept: str,
        target_concept: str,
        collector: Collector,
    ) -> AsyncGenerator[str, None]:
        """
        Peek at an edge by streaming a brief explanation of the relationship.

        This method:
        1. Verifies the user has access to the knowledge graph
        2. Streams the explanation from the BAML PeekEdge function

        Args:
            user_id: The ID of the user requesting the peek
            knowledge_graph_id: The ID of the knowledge graph containing the edge
            source_concept: The name of the source concept
            target_concept: The name of the target concept
            collector: BAML Collector for tracking token usage

        Yields:
            Streamed strings representing the relationship explanation
        """
        # Fetch the knowledge graph from the database
        knowledge_graph = await self.knowledge_graph_repository.get_by_id(knowledge_graph_id)
        if not knowledge_graph:
            raise ValueError(f"Knowledge graph with ID {knowledge_graph_id} not found")

        if knowledge_graph.UserId != user_id:
            raise PermissionError("User does not have access to this knowledge graph")
        
        collector.clear()

        stream = b.stream.PeekEdge(
            source_concept=source_concept,
            target_concept=target_concept,
            baml_options={"collector": collector}
        )

        async for chunk in stream:
            if chunk:
                yield chunk

    # ==================== GRAPH READ OPERATIONS ====================

    async def get_full_graph(self, knowledge_graph_id: str) -> Optional[GraphData]:
        """
        Get the full graph data (all nodes and edges) for a knowledge graph.

        Args:
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            GraphData containing all nodes and edges
        """
        return await self.knowledge_graph_repository.get_all_graph_data(knowledge_graph_id)

    # ==================== CONCEPT EXPANSION HELPERS ====================

    def _process_expanded_concept(
        self,
        concept: str,
        parent_node: ConceptNode,
        node_index: dict,
        commands: SubGraphCommands,
    ) -> list[str]:
        """
        Process an expanded concept, checking if it already exists in the index.

        If the node exists, creates only an edge command. If new, creates both
        node and edge commands. Also updates the parent node's outgoing count.

        Args:
            concept: The concept string to process
            parent_node: The parent ConceptNode being expanded
            node_index: Dictionary of existing node_id -> ConceptNode
            commands: SubGraphCommands to add operations to

        Returns:
            List of JSON strings for commands to yield
        """
        result = []
        node = self._create_node(concept, "leaf")

        if parent_node.data.type != "root":
            parent_node.data.type = "hub"

        if node.id in node_index:
            # Node already exists - just create an edge to link to it
            existing_node = node_index[node.id]
            edge = self._create_edge(parent_node, existing_node)
            add_edge_command = SubGraphChunkCommand(
                command=SubGraphCommand.ADD,
                chunk=SubGraphChunk(node=None, edge=edge)
            )
            commands.edges_to_add.append(edge)
            result.append(add_edge_command.model_dump_json() + "\n")
        else:
            # New node - create both node and edge
            edge = self._create_edge(parent_node, node)
            add_command = SubGraphChunkCommand(
                command=SubGraphCommand.ADD,
                chunk=SubGraphChunk(node=node, edge=edge)
            )
            commands.add_command(add_command)
            result.append(add_command.model_dump_json() + "\n")

            # Add to index so subsequent duplicates in this stream are caught
            node_index[node.id] = node

        # Update parent node's outgoing count
        parent_node.data.outgoing += 1
        update_command = SubGraphChunkCommand(
            command=SubGraphCommand.UPDATE,
            chunk=SubGraphChunk(node=parent_node, edge=None)
        )
        commands.add_command(update_command)
        result.append(update_command.model_dump_json() + "\n")

        return result

    # Private Methods
    
    def _create_node(self, concept: str, type: str) -> ConceptNode:
        """
        Map a concept string to a node object with SHA256 hash ID.

        Args:
            concept: The concept string

        Returns:
            ConceptNode with id, name, and data fields
        """
        # Replace spaces with underscores and create SHA256 hash
        concept_normalized = concept.replace(" ", "_").lower()
        node_id = hashlib.sha256(concept_normalized.encode()).hexdigest()
        timestamp = datetime.now(timezone.utc).isoformat()

        return ConceptNode(
            id=node_id,
            name=concept,
            data=NodeData(
                name=concept,
                incoming=0,
                outgoing=0,
                type=type,
                timestamp=timestamp,
            ),
        )
    
    def _create_edge(self, from_node: ConceptNode, to_node: ConceptNode) -> ConceptEdge:
        """
        Create a ConceptEdge linking two ConceptNodes.

        Args:
            from_node: The source ConceptNode
            to_node: The target ConceptNode

        Returns:
            ConceptEdge representing the link between the nodes
        """
        edge_id = hashlib.sha256(f"{from_node.id}_{to_node.id}".encode()).hexdigest()
        timestamp = datetime.now(timezone.utc).isoformat()

        return ConceptEdge(
            id=edge_id,
            source=from_node.id,
            target=to_node.id,
            data={
                "timestamp": timestamp,
            },
        )

    async def _build_path_with_neighbors(
        self,
        node_id: str,
        knowledge_graph_id: str,
    ) -> list[NodeWithNeighbors]:
        """
        Build a path from a node to the root, including neighbors for each node.

        Args:
            node_id: The ID of the node to trace from
            knowledge_graph_id: The ID of the knowledge graph

        Returns:
            List of NodeWithNeighbors objects containing node name and neighbor names
        """
        raw_path = await trace_path(node_id, knowledge_graph_id)
        path = []
        for node in raw_path:
            neighbors = await get_neighboring_nodes(node["id"], 1, "both", knowledge_graph_id)
            # Filter out the node being traced and nodes with empty names
            filtered_neighbors = [
                n["name"] for n in neighbors
                if n["id"] != node_id and n["name"] != ""
            ]
            path.append(NodeWithNeighbors(
                name=node["name"],
                neighbors=filtered_neighbors,
            ))
        return path

    async def _persist_subgraph_task(
        self,
        knowledge_graph_id: str,
        commands: SubGraphCommands,
    ) -> None:
        """
        Background task to persist subgraph commands (add, update, delete).

        Args:
            knowledge_graph_id: The ID of the knowledge graph
            commands: SubGraphCommands containing all operations to apply
        """
        await self.knowledge_graph_repository.apply_commands(knowledge_graph_id, commands)