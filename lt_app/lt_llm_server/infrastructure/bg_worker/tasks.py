"""
This module contains the Celery tasks that are used to perform background work.
"""
# pylint: disable=protected-access
import asyncio
import logging
import time
from celery import Task
from psycopg import Error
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
def run_bg_task(self: Task, cmap_id: str):
    """Sets task progres in bg"""

    connection_pool_provider: AsyncConnectionPoolProvider = AsyncConnectionPoolProvider._instance

    progress = 0

    # retreive cmap metadata
    # for each seed_topic, generate new topics that are related to the seed topic
    # connect them to the seed topic

    while progress < 100:
        progress += 10  # Simulate progress increment
        self.update_state(state="PROGRESS", meta={"progress": progress})
        time.sleep(1)

    event_loop = asyncio.get_event_loop()
    event_loop.run_until_complete(initialize_concept_map(cmap_id, connection_pool_provider))

    return "TASK DONE"
