from typing import List
from datetime import datetime
from common.BaseEntity import BaseEntity
from application.dtos.conceptmapmetadata import ConceptMapMetadataDTO

class ConceptMapMetadata(BaseEntity):
   def __init__(self, seed_topics: List[str], prompt:str, name:str, 
         field:str, description:str, id: str = None, created_at: datetime = None, updated_at: datetime = None):
      super().__init__()
      self.seed_topics: List[str] = seed_topics
      self.prompt: str = prompt
      self.name: str = name
      self.field: str = field
      self.description: str = description

   @classmethod
   def from_dto(cls, dto: ConceptMapMetadataDTO) -> "ConceptMapMetadata":
      raise NotImplementedError

   def to_dto(self) -> ConceptMapMetadataDTO:
      raise NotImplementedError