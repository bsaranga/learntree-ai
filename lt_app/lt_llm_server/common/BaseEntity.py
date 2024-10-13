import uuid
from typing import List, Any
from datetime import datetime
from abc import ABC, abstractmethod

class BaseEntity(ABC):
    def __init__(self):
        self.id = str(uuid.uuid4())
        self.created_at = datetime.now()
        self.updated_at = None

    @classmethod
    @abstractmethod
    def from_dto(cls, dto: Any) -> "BaseEntity":
        '''Converts a DTO to an entity, and sets a new id for the entity'''
        raise NotImplementedError
    
    @abstractmethod
    def to_dto(self) -> Any:
        '''Converts an entity, to a DTO'''
        raise NotImplementedError
    
    def subset(self, fields: List[str]) -> dict:
        '''Returns a dictionary with the subset of fields requested'''
        return {field: getattr(self, field) for field in fields if hasattr(self, field)}