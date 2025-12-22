"""
Concept map service for creating and storing concept maps.
Uses BAML client to extract metadata and stores in the database.
"""
from datetime import datetime, timezone
from typing import Tuple

from baml_py import Collector, Usage
from sqlalchemy.ext.asyncio import AsyncSession

from baml_client.async_client import b
from baml_client.types import ConceptMapMetadata
from app.models.generated import ConceptMaps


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
