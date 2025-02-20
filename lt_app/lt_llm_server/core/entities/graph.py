"""
Graph entity
"""
from datetime import datetime
from typing import Dict
from common.baseentity import BaseEntity

class Graph(BaseEntity):
    """
    Graph entity
    """
    def __init__(
            self,
            chunk_id: str,
            graph_data: Dict[str, any],
            fk_cmap_id: str,
            created_at: datetime = None,
            updated_at: datetime = None
        ):
        super().__init__(entity_id=chunk_id, created_at=created_at, updated_at=updated_at)

        self.chunk_id = chunk_id
        self.graph_data = graph_data
        self.fk_cmap_id = fk_cmap_id
