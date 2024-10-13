from typing import Any
from common.BaseEntity import BaseEntity

class ConceptMapMetadata(BaseEntity):
   def __init__(self):
      super().__init__()
      self.name = None
      self.field = None
      self.description = None
      self.seed_topics = None
      self.prompt = None

   @classmethod
   def from_dto(cls, dto: Any) -> BaseEntity:
      raise NotImplementedError

   def to_dto(self) -> Any:
      raise NotImplementedError

