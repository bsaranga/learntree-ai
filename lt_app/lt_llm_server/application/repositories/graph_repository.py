#pylint: disable=line-too-long
"""
This module contains the implementation of the concept map metadata repository.
"""
import logging
from psycopg import Error
from psycopg.types.json import Jsonb
from application.dtos.request.document import DocumentDTO
from application.dtos.request.subgraph import Edge, GraphData, Node, SubGraphDTO
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

class GraphRepository():
    """
    ConceptMapMetadataRepository class is responsible for handling the 
    data access logic for the ConceptMapMetadata entity.
    """
    def __init__(self):
        self.pool_provider = AsyncConnectionPoolProvider._instance

    async def save_sub_graph(self, sub_graph: SubGraphDTO) -> None:
        """Saves sub graph"""
        async with self.pool_provider.get_connection() as conn:
            try:
                nodes = sub_graph.graph_data.nodes
                edges = sub_graph.graph_data.edges
                async with conn.cursor() as cur:

                    # insert all nodes
                    node_tuples = [
                        (
                            f"{sub_graph.cmap_id}_{node.id}",
                            Jsonb(node.node_data),
                            sub_graph.cmap_id,
                            node.timestamp,
                            None
                        ) for node in nodes
                    ]
                    query = "INSERT INTO nodes (node_id, node_data, fk_cmap_id, created_at, updated_at) VALUES (%s, %s, %s, %s, %s)"
                    await cur.executemany(query, node_tuples)

                    # insert all edges
                    edge_tuples = [
                        (
                            edge.id,
                            Jsonb(edge.edge_data),
                            f"{sub_graph.cmap_id}_{edge.source}",
                            f"{sub_graph.cmap_id}_{edge.target}",
                            sub_graph.cmap_id,
                            edge.timestamp,
                            None
                        ) for edge in edges
                    ]

                    query = "INSERT INTO edges (edge_id, edge_data, fk_source_node_id, fk_target_node_id, fk_cmap_id, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s, %s)"
                    await cur.executemany(query, edge_tuples)

                await conn.commit()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while saving sub graph") from e

    async def get_sub_graph(self, cmap_id: str) -> SubGraphDTO:
        """Retreives graph as list of sub-graph objects"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """select * from nodes \
                        where fk_cmap_id = %s \
                        order by created_at""",
                        (cmap_id,)
                    )
                    nodes = await cur.fetchall()

                    await cur.execute(
                        """select * from edges \
                        where fk_cmap_id = %s \
                        order by created_at""",
                        (cmap_id,)
                    )
                    edges = await cur.fetchall()

                    node_list = [
                        Node(
                            id=node[1].split('_')[-1], # we only need the id, not the cmap_id
                            node_data=node[2],
                            timestamp=node[4].isoformat()
                        ) for node in nodes
                    ]

                    edge_list = [
                        Edge(
                            id=edge[1],
                            edge_data=edge[2],
                            source=edge[3].split('_')[-1], # we only need the id, not the cmap_id
                            target=edge[4].split('_')[-1], # we only need the id, not the cmap_id
                            timestamp=(edge[7] or edge[6]).isoformat()
                        ) for edge in edges
                    ]

                    graph_data = GraphData(
                        nodes=node_list,
                        edges=edge_list
                    )

                    sub_graph_dto = SubGraphDTO(
                        cmap_id=cmap_id,
                        graph_data=graph_data
                    )

                    return sub_graph_dto
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while retreiving sub graph data") from e

    async def update_nodes(self, nodes: list[Node], cmap_id: str) -> None:
        """Updates nodes"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    for node in nodes:
                        await cur.execute(
                            """update nodes set node_data = %s, updated_at = %s where node_id = %s""",
                            (
                                Jsonb(node.node_data),
                                node.timestamp,
                                f"{cmap_id}_{node.id}"
                            )
                        )
                await conn.commit()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while updating nodes") from e
            
    async def update_edges(self, edges: list[Edge], cmap_id: str) -> None:
        """Updates edges"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    for edge in edges:
                        await cur.execute(
                            """update edges set edge_data = %s, updated_at = %s where edge_id = %s and fk_cmap_id = %s""",
                            (
                                Jsonb(edge.edge_data),
                                edge.timestamp,
                                edge.id,
                                cmap_id
                            )
                        )
                await conn.commit()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while updating edges") from e

    async def create_document(self, cmap_id: str, document: DocumentDTO) -> None:
        """Creates a document"""
        async with self.pool_provider.get_connection() as conn:
            try:
                async with conn.cursor() as cur:
                    if document.document_type.value == "explanation":
                        
                        document_dict = document.model_dump()
                        
                        await cur.execute(
                            """insert into documents (document_id, document_data, doc_type, fk_cmap_id, fk_node_id, created_at) values (%s, %s, %s, %s, %s, %s)""",
                            (
                                document.document_id,
                                Jsonb({
                                    "citations": document_dict["citations"],
                                    "info_box": document_dict["info_box"],
                                    "explanation": document_dict["explanation"],
                                }),
                                document.document_type,
                                cmap_id,
                                document.node_id,
                                document.timestamp
                            )
                        )
                    elif document.document_type == "user_chat" or document.document_type == "direct_response":
                        await cur.execute(
                            """insert into documents (document_id, document_data, doc_type, fk_cmap_id, fk_node_id, created_at) values (%s, %s, %s, %s, %s, %s)""",
                            (
                                document.document_id,
                                Jsonb({
                                    "data": document.data
                                }),
                                document.document_type,
                                cmap_id,
                                document.node_id,
                                document.timestamp
                            )
                        )
                await conn.commit()
            except Error as e:
                await conn.rollback()
                logging.error("An error occurred: %s", e)
                raise RuntimeError("An error occurred while creating document") from e
