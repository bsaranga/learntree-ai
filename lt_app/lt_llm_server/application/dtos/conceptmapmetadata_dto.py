from common.BaseDTO import BaseDTO
from common.Entity import Entity


class ConceptMapMetadataDto(BaseDTO):
   def __init__(self):
      super().__init__()
      self.name = None
      self.field = None
      self.description = None
      self.seed_topics = None
      self.prompt = None
   
   @classmethod
   def from_entity(cls, entity: Entity) -> BaseDTO:
      raise NotImplementedError

   def to_entity(self) -> Entity:
      raise NotImplementedError
