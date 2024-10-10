from typing import List
from common.Entity import Entity
from abc import ABC, abstractmethod

class BaseDTO(ABC):
    @classmethod
    @abstractmethod
    def from_entity(cls, entity: Entity) -> "BaseDTO":
        raise NotImplementedError
    
    @abstractmethod
    def to_entity(self) -> Entity:
        raise NotImplementedError
    
    def subset(self, fields: List[str]) -> dict:
        return {field: getattr(self, field) for field in fields if hasattr(self, field)}