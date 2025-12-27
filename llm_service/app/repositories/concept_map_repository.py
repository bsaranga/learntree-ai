"""
Repository for ConceptMaps database operations.
"""
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated import ConceptMaps


class ConceptMapRepository:
    """
    Repository for ConceptMaps data access operations.
    """

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, concept_map_id: str) -> Optional[ConceptMaps]:
        """
        Fetch a concept map by its ID.

        Args:
            concept_map_id: The ID of the concept map to fetch

        Returns:
            The ConceptMaps entity or None if not found
        """
        return await self.db.get(ConceptMaps, concept_map_id)
