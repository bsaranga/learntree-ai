from typing import Any
from common.BaseDTO import BaseDTO


class ConceptMapMetadataDto(BaseDTO):
   def __init__(self):
      super().__init__()
      self.name = None
      self.field = None
      self.description = None
      self.seed_topics = None
      self.prompt = None
   
   @classmethod
   def from_entity(cls, entity: Any) -> BaseDTO:
      raise NotImplementedError

   def to_entity(self) -> Any:
      raise NotImplementedError
