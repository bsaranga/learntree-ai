"""
This module contains the Celery tasks that are used to perform background work.
"""
# pylint: disable=protected-access
import threading
import time
import json
import logging
from typing import List, Tuple
from psycopg import Error
from application.providers.chains.graph import get_cmap_initializer_chain
from application.services.graph_service import get_graph_from_dict
from application.services.memcache_service import MemCacheService
from core.entities.edge import Edge
from core.entities.node import Node
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

async def initialize_concept_map(cmap_id: str) -> None:
    """
    Initializes a concept map in the database by setting the 'initialized' field to True.

    Args:
        cmap_id (str): The unique identifier of the concept map to initialize.

    Returns:
        None
    """
    connection_pool_provider = AsyncConnectionPoolProvider._instance
    async with connection_pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                await cur.execute("""UPDATE \"concept_map_metadata\" \
                SET \"initialized\" = TRUE WHERE \"concept_map_id\" = %s""", (cmap_id,))
        except Error as e:
            logging.error("An error occurred: %s", e)
            await conn.rollback()

def node_list_to_str_tuple_list(nodes: List[Node]) -> List[Tuple[str, str, str, str]]:
    """Converts a list of nodes to a list of tuples"""
    return [(node.entity_id, node.name, node.data, node.cmap_id) for node in nodes]

def edge_list_to_str_tuple_list(edges: List[Edge]) -> List[Tuple[str, str, str, str, str]]:
    """Converts a list of edges to a list of tuples"""
    return [(
        edge.entity_id,
        edge.cmap_id,
        edge.from_node,
        edge.to_node,
        edge.data) for edge in edges]

async def insert_nodes(nodes: List[Node]) -> None:
    """Inserts nodes into the database"""
    pool_provider = AsyncConnectionPoolProvider._instance
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                await cur.executemany(
                    """INSERT INTO nodes (node_id, name, data, fk_cmap_id)\
                    VALUES (%s, %s, %s, %s)""",
                    node_list_to_str_tuple_list(nodes)
                )
        except Error as e:
            logging.error("An error occurred during node insertion: %s", e)
            await conn.rollback()

async def insert_edges(edges: List[Edge]) -> None:
    """Inserts edges into the database"""
    pool_provider = AsyncConnectionPoolProvider._instance
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                await cur.executemany(
                    """INSERT INTO edges (edge_id, fk_cmap_id, "from", "to", data)\
                    VALUES (%s, %s, %s, %s, %s)""",
                    edge_list_to_str_tuple_list(edges)
                )
        except Error as e:
            logging.error("An error occurred during edge insertion: %s", e)
            await conn.rollback()

def set_outgoing_incoming_count(nodes: List[Node], edges: List[Edge]) -> None:
    """Sets the outgoing and incoming count for each node"""
    for node in nodes:

        outgoing = 0
        incoming = 0

        for edge in edges:
            if edge.from_node == node.entity_id:
                outgoing += 1
            if edge.to_node == node.entity_id:
                incoming += 1

        node.data = json.dumps({
            "outgoing": outgoing,
            "incoming": incoming
        })

async def initialize_level1_cmap(
    model: str,
    user_id: str,
    cmap_id: str,
    prompt: str,
    name: str,
    field: str
    ):
    """Initializes the 1st level of the cmap"""
    pass

async def initialize_cmap_background(
        model: str,
        user_id: str,
        cmap_id: str,
        seed_topics: List[str],
        prompt: str,
        name: str,
        field: str
    ):
    """Sets task progres in bg"""

    stop_event = threading.Event()

    def pseudo_inc():
        for i in range(50):
            if stop_event.is_set():
                break
            MemCacheService.set_cmap_progress(cmap_id, i)
            time.sleep(0.1)

        for i in range(51, 79):
            if stop_event.is_set():
                break
            MemCacheService.set_cmap_progress(cmap_id, i)
            time.sleep(0.5)

        for i in range(80, 100):
            if stop_event.is_set():
                break
            MemCacheService.set_cmap_progress(cmap_id, i)
            time.sleep(1)
        print("cleaning pseudo incrementer thread")

    t = threading.Thread(target=pseudo_inc)
    t.start()

    MemCacheService.set_cmap_progress(cmap_id, 0)

    initializer_chain = get_cmap_initializer_chain(model, user_id)

    invoke_args = [
        {
            "num": 10,
            "seed_topics": seed_topics,
            "guiding_prompt": prompt,
            "name_of_concept_map": name,
            "field_of_study": field,
            "selected_seed_topic": seed_topic
        } for seed_topic in seed_topics
    ]

    result = initializer_chain.batch(invoke_args)

    topic_map = {seed_topic: res for seed_topic, res in zip(seed_topics, result)}

    [nodes, edges] = get_graph_from_dict(cmap_id, topic_map)

    set_outgoing_incoming_count(nodes, edges)

    await insert_nodes(nodes)

    await insert_edges(edges)

    # log the node relationships
    for e in edges:
        n1 = next(node.name for node in nodes if node.entity_id == e.from_node)
        n2 = next(node.name for node in nodes if node.entity_id == e.to_node)
        print(f"{n1} -> {n2}")

    await initialize_concept_map(cmap_id)

    # cleanup the pseudo incrementer thread
    stop_event.set()
    t.join()

    MemCacheService.set_cmap_progress(cmap_id, 100)
    eviction_timer = threading.Timer(5, MemCacheService.remove_cmap_progress, args=(cmap_id,))
    eviction_timer.start()
