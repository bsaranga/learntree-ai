from nanoid import generate
from datetime import datetime
from abc import ABC

class BaseEntity(ABC):
    def __init__(self, entity_id:str=None, created_at:datetime=None, updated_at:datetime=None):
        self.entity_id = entity_id or generate()
        self.created_at = created_at or datetime.now()
        self.updated_at = updated_at