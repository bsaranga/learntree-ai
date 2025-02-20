#pylint: disable=line-too-long
"""
This module contains the implementation of the concept map metadata repository.
"""
import logging
from typing import Dict, List
from psycopg import Error
from psycopg.types.json import Jsonb
from core.entities.graph import Graph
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

    async def save_graph_chunk(self, graph_chunk: Graph) -> None:
        """Saves graph chunk"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """insert into \"graph\" (\
                        \"chunk_id\", \
                        \"graph_data\", \
                        \"fk_cmap_id\", \
                        \"created_at\", \
                        \"updated_at\") values \
                        (%s, %s, %s, %s, %s)""",
                        (
                            graph_chunk.chunk_id,
                            Jsonb(graph_chunk.graph_data),
                            graph_chunk.fk_cmap_id,
                            graph_chunk.created_at,
                            graph_chunk.updated_at
                        )
                    )
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while saving graph chunk") from e
