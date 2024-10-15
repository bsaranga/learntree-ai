from nanoid import generate
from datetime import datetime
from abc import ABC

class BaseEntity(ABC):
    def __init__(self):
        self.entity_id = generate()
        self.created_at = datetime.now()
        self.updated_at = None