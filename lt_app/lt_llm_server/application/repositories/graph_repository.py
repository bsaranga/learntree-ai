#pylint: disable=line-too-long
"""
This module contains the implementation of the concept map metadata repository.
"""
import logging
from typing import Any, Dict, List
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

    async def get_graph_by_cmapid(self, cmap_id: str) -> List[Any]:
        """Gets graph data by cmap ID"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """select * from \"graph\" as g \
                        where g.\"fk_cmap_id\" = %s \
                        order by g.\"created_at\"""",
                        (cmap_id,)
                    )
                    res = await cur.fetchall()
                    return [row[2] for row in res]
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

    async def update_graph_chunk(self, graph_chunk: Graph) -> None:
        """Updates graph chunk"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """update \"graph\" \
                        set \"graph_data\" = %s, \
                        \"updated_at\" = %s \
                        where \"chunk_id\" = %s""",
                        (
                            Jsonb(graph_chunk.graph_data),
                            graph_chunk.updated_at,
                            graph_chunk.chunk_id
                        )
                    )
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while updating graph chunk") from e
