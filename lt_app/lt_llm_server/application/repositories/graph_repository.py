#pylint: disable=line-too-long
"""
This module contains the implementation of the concept map metadata repository.
"""
import logging
from psycopg import Error
from typing import Dict, List
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class GraphRepository():
    """
    ConceptMapMetadataRepository class is responsible for handling the 
    data access logic for the ConceptMapMetadata entity.
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def get_graph_by_cmapid(self, cmap_id: str) -> Dict[str, List]:
        """Gets graph data by cmap ID"""
        async with self.pool_provider.get_connection() as conn:
            try:
                pass
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving graph data") from e
