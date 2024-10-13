from typing import Any
from common.BaseEntity import BaseEntity
from application.dtos.conceptmapmetadata import ConceptMapMetadataDTO

class ConceptMapMetadata(BaseEntity):
   def __init__(self):
      super().__init__()
      self.seed_topics = None
      self.prompt = None
      self.name = None
      self.field = None
      self.description = None

   @classmethod
   def from_dto(cls, dto: ConceptMapMetadataDTO) -> "ConceptMapMetadata":
      raise NotImplementedError

   def to_dto(self) -> ConceptMapMetadataDTO:
      raise NotImplementedError

