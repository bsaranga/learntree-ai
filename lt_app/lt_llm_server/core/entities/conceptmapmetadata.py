"""
ConceptMapMetadata Entity
"""
from datetime import datetime
from common.baseentity import BaseEntity

class ConceptMapMetadata(BaseEntity):
    """
    ConceptMapMetadata Entity
    """

    def __init__(
        self,
        prompt: str,
        name: str,
        field: str,
        description: str,
        cmap_id: str = None,
        created_at: datetime = None,
        updated_at: datetime = None,
        initialized: bool = None
      ):

        super().__init__(cmap_id, created_at, updated_at)

        self.prompt: str = prompt
        self.name: str = name
        self.field: str = field
        self.description: str = description
        self.initialized: bool = initialized
