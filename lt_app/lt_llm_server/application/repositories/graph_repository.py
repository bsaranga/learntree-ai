#pylint: disable=line-too-long
"""
This module contains the implementation of the concept map metadata repository.
"""
import logging
from typing import Any, Dict, List, Sequence
from psycopg import Cursor, Error
from core.entities.edge import Edge
from core.entities.node import Node
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class NodeRowFactory:
    """
    Converts the result of a database query to a Node object.
    """
    def __init__(self, cursor: Cursor[Any]):
        if cursor.description is not None:
            self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        return Node(
            node_id=data['node_id'],
            name=data['name'],
            data=data['data'],
            cmap_id=data['fk_cmap_id'],
        )

class EdgeRowFactory:
    """
    Converts the result of a database query to an Edge object.
    """
    def __init__(self, cursor: Cursor[Any]):
        if cursor.description is not None:
            self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]):
        data = dict(zip(self.fields, values))
        return Edge(
            edge_id=data['edge_id'],
            cmap_id=data['fk_cmap_id'],
            from_node=data['from'],
            to_node=data['to'],
            data=data['data']
        )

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
                nodes: List[Node] = []
                edges: List[Edge] = []
                async with conn.cursor(row_factory=NodeRowFactory) as cur:
                    cmapquery = await cur.execute("select * from \"nodes\" WHERE \"fk_cmap_id\" = %s", (cmap_id,))
                    nodes.extend(await cmapquery.fetchall())
                async with conn.cursor(row_factory=EdgeRowFactory) as cur:
                    cmapquery = await cur.execute("select * from \"edges\" WHERE \"fk_cmap_id\" = %s", (cmap_id,))
                    edges.extend(await cmapquery.fetchall())
                return {
                    "nodes": nodes,
                    "edges": edges
                }
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving graph data") from e
