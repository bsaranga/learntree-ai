"""
This module contains the Celery tasks that are used to perform background work.
"""
# pylint: disable=protected-access
import asyncio
import logging
import time
from typing import List
from celery import Task
from psycopg import Error
from application.providers.chains.graph import get_cmap_initializer_chain
from application.services.graph_service import get_graph_from_dict
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
from .celery_worker import app

async def initialize_concept_map(
        cmap_id: str,
        connection_pool_provider: AsyncConnectionPoolProvider
    ) -> None:
    """
    Initializes a concept map in the database by setting the 'initialized' field to True.

    Args:
        cmap_id (str): The unique identifier of the concept map to initialize.

    Returns:
        None
    """

    async with connection_pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                await cur.execute("""UPDATE \"concept_map_metadata\" \
                SET \"initialized\" = TRUE WHERE \"concept_map_id\" = %s""", (cmap_id,))
        except Error as e:
            logging.error("An error occurred: %s", e)
            await conn.rollback()

@app.task(bind=True)
def initialize_cmap_background(
        self: Task,
        model: str,
        user_id: str,
        cmap_id: str,
        seed_topics: List[str],
        prompt: str,
        name: str,
        field: str
    ):
    """Sets task progres in bg"""

    self.update_state(state="PROGRESS", meta={"progress": 0})

    event_loop = asyncio.get_event_loop()
    connection_pool_provider: AsyncConnectionPoolProvider = AsyncConnectionPoolProvider._instance
    initializer_chain = get_cmap_initializer_chain(model, user_id)

    self.update_state(state="PROGRESS", meta={"progress": 25})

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

    self.update_state(state="PROGRESS", meta={"progress": 50})

    topic_map = {seed_topic: res for seed_topic, res in zip(seed_topics, result)}

    [nodes, edges] = get_graph_from_dict(cmap_id, topic_map)

    self.update_state(state="PROGRESS", meta={"progress": 75})

    for e in edges:
        n1 = next(node.name for node in nodes if node.entity_id == e.from_node)
        n2 = next(node.name for node in nodes if node.entity_id == e.to_node)
        print(f"{n1} -> {n2}")

    event_loop.run_until_complete(initialize_concept_map(cmap_id, connection_pool_provider))

    self.update_state(state="PROGRESS", meta={"progress": 100})

    return "TASK DONE"
