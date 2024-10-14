from abc import ABC, abstractmethod
from typing import List
from core.entities.conceptmapmetadata import ConceptMapMetadata

class IConceptMapMetadataRepository(ABC):
    @abstractmethod
    async def save_conceptmapmetadata_for_user(self, user_id:str, conceptmapmetadata: ConceptMapMetadata) -> ConceptMapMetadata:
        raise NotImplementedError
    
    @abstractmethod
    async def get_conceptmapmetadata_by_user(self, user_id: str) -> List[ConceptMapMetadata]:
        raise NotImplementedError