"""
Concept map service for creating and storing concept maps.
Uses BAML client to extract metadata and stores in the database.
"""
import json
import uuid
from datetime import datetime, timezone
from typing import AsyncGenerator, List, Tuple

from fastapi import BackgroundTasks
from baml_py import Collector, Usage
from sqlalchemy.ext.asyncio import AsyncSession

from baml_client.async_client import b
from baml_client.types import ConceptMapMetadata, SubGraphDefinition
from app.models.generated import ConceptMaps
from app.repositories.concept_map_repository import ConceptMapRepository


class ConceptMapService:
    """
    Service for creating concept maps with AI-generated metadata.

    Uses the BAML ExtractConceptMapMetadata function to generate:
    - A title for the concept map
    - Field/discipline tags
    """

    def __init__(self, db: AsyncSession):
        self.db = db
        self.collector = Collector("concept_map_metadata_collector")
        self.concept_map_repository = ConceptMapRepository(db)

    async def extract_metadata(self, user_prompt: str) -> Tuple[ConceptMapMetadata, Usage]:
        """
        Extract concept map metadata from a user prompt using the BAML client.

        Args:
            user_prompt: The user's prompt describing what concept map they want

        Returns:
            Tuple of (ConceptMapMetadata, Usage) where:
            - ConceptMapMetadata has concept_map_title and field_tags
            - Usage contains input_tokens and output_tokens from the LLM call
        """
        self.collector.clear()

        metadata = await b.ExtractConceptMapMetadata(
            user_prompt=user_prompt,
            baml_options={"collector": self.collector}
        )

        return metadata, self.collector.usage

    async def create_concept_map(
        self,
        concept_map_id: str,
        user_id: str,
        user_prompt: str,
        metadata: ConceptMapMetadata,
    ) -> ConceptMaps:
        """
        Create a new concept map record in the database.

        Args:
            concept_map_id: The client-generated ID for the concept map
            user_id: The ID of the user creating the concept map
            user_prompt: The original user prompt
            metadata: The extracted metadata from the BAML client

        Returns:
            The created ConceptMaps entity
        """
        now = datetime.now(timezone.utc)

        concept_map = ConceptMaps(
            Id=concept_map_id,
            Name=metadata.concept_map_title or "Untitled Concept Map",
            Metadata={
                "user_prompt": user_prompt,
                "field_tags": metadata.field_tags,
            },
            UserId=user_id,
            CreatedAt=now,
            UpdatedAt=now,
        )

        self.db.add(concept_map)
        await self.db.commit()
        await self.db.refresh(concept_map)

        return concept_map

    async def initialize_concept_map(
        self,
        user_id: str,
        concept_map_id: str,
        background_tasks: BackgroundTasks,
    ) -> AsyncGenerator[str, None]:
        """
        Initialize a concept map by streaming foundational concepts.

        This method:
        1. Streams foundational concepts to the frontend in real-time
        2. Schedules a background task to persist the concepts after streaming

        Args:
            user_id: The ID of the user requesting initialization
            concept_map_id: The ID of the concept map to initialize
            background_tasks: FastAPI BackgroundTasks for scheduling persistence

        Yields:
            Streamed JSON strings representing foundational concepts
        """
        # Fetch the concept map from the database
        concept_map = await self.concept_map_repository.get_by_id(concept_map_id)
        if not concept_map:
            raise ValueError(f"Concept map with ID {concept_map_id} not found")

        if concept_map.UserId != user_id:
            raise PermissionError("User does not have access to this concept map")

        # Extract metadata fields
        metadata = concept_map.Metadata
        user_prompt = metadata.get("user_prompt", "")
        field_tags = metadata.get("field_tags", [])

        stream = b.stream.InitializeSubGraph(
            SubGraphDefinition(
                user_prompt=user_prompt,
                field_tags=field_tags,
                number_of_root_concepts=5
            )
        )

        # Track yielded concepts to avoid duplicates
        yielded_count = 0
        subgraph_content = None

        async for chunk in stream:
            if subgraph_content is not None and len(subgraph_content) > 1:
                # Yield only newly completed concepts (all except the last which may be incomplete)
                completed_count = len(subgraph_content) - 1
                for i in range(yielded_count, completed_count):
                    yield json.dumps(subgraph_content[i]) + "\n"
                yielded_count = completed_count
            subgraph_content = chunk

        # Yield any remaining concepts from the final chunk
        if subgraph_content is not None:
            for i in range(yielded_count, len(subgraph_content)):
                yield json.dumps(subgraph_content[i]) + "\n"

        # Schedule background task to persist concepts
        background_tasks.add_task(
            self._to_graph_representation,
            concept_map_id,
            subgraph_content,
        )

    async def _to_graph_representation(
        self,
        concept_map_id: str,
        concepts: List[str] | None,
    ) -> None:
        """
        Background task to persist streamed concepts.

        Args:
            concept_map_id: The ID of the concept map
            subgraph_id: The ID of the subgraph to store nodes in
            concepts: List of concept strings to persist
        """
        # TODO: Implement persistence logic
        # subgraph = await self.subgraph_service.create_subgraph(concept_map_id)
        if concepts is not None:
            print(f"Persisting {len(concepts)} concepts for concept map {concept_map_id}")
            print(f"Concepts: {concepts}")