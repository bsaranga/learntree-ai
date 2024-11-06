"""
BaseEntity class is an abstract class that is used to 
define the basic structure of all entities in the system.
"""
from datetime import datetime
from abc import ABC
from nanoid import generate

class BaseEntity(ABC):
    """
    Abstracts the entity
    """
    def __init__(self, entity_id:str=None, created_at:datetime=None, updated_at:datetime=None):
        self.entity_id = entity_id or generate(
            alphabet="""ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890""",
            size=16
        )

        self.created_at = created_at or datetime.now()
        self.updated_at = updated_at

class GraphEntity(ABC):
    """
    Abstracts graph entities, such as nodes and edges
    """
    def __init__(self, entity_id:str=None):
        self.entity_id = entity_id or generate(
            alphabet="""ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890""",
            size=50
        )
