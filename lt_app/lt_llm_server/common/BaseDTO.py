import uuid
from typing import List, Any
from datetime import datetime
from abc import ABC, abstractmethod

class BaseDTO(ABC):
    def __init__(self):
        self.id = str(uuid.uuid4())
        self.created_at = datetime.now()
        self.updated_at = None

    @classmethod
    @abstractmethod
    def from_entity(cls, entity: Any) -> "BaseDTO":
        '''Converts an entity to a DTO, and sets a new id for the DTO'''
        raise NotImplementedError
    
    @abstractmethod
    def to_entity(self) -> Any:
        '''Converts a DTO to an entity, discards the id'''
        raise NotImplementedError
    
    def subset(self, fields: List[str]) -> dict:
        '''Returns a dictionary with the subset of fields requested'''
        return {field: getattr(self, field) for field in fields if hasattr(self, field)}