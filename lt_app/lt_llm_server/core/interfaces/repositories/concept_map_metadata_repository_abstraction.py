"""
This file contains the abstraction of the concept map metadata repository.
"""
from abc import ABC, abstractmethod
from typing import List
from core.entities.conceptmapmetadata import ConceptMapMetadata

class IConceptMapMetadataRepository(ABC):
    """
    Interface for concept map metadata repository
    """
    @abstractmethod
    async def save_conceptmapmetadata_for_user(
            self, user_id:str, conceptmapmetadata: ConceptMapMetadata) -> ConceptMapMetadata:
        """
        Save concept map metadata for a user
        """
        raise NotImplementedError

    @abstractmethod
    async def get_conceptmapmetadata_by_user(self, user_id: str) -> List[ConceptMapMetadata]:
        """
        Get concept map metadata by user
        """
        raise NotImplementedError
