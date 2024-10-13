from abc import ABC, abstractmethod
from core.entities.conceptmapmetadata import ConceptMapMetadata

class IConceptMapMetadataRepository(ABC):
    @abstractmethod
    async def save_conceptmapmetadata(self, conceptmapmetadata: ConceptMapMetadata) -> ConceptMapMetadata:
        raise NotImplementedError
    
    @abstractmethod
    async def get_conceptmapmetadata_by_user(self, user_id: str) -> ConceptMapMetadata:
        raise NotImplementedError