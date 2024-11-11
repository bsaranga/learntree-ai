"""
This module contains the Celery tasks that are used to perform background work.
"""

import asyncio
import time
from celery import Task
from psycopg import Error

from infrastructure.database.syncpoolprovider import SyncConnectionPoolProvider
from .celery_worker import app

def initialize_concept_map(cmap_id: str, connection_pool_provider: SyncConnectionPoolProvider):
    """
    Initializes a concept map in the database by setting the 'initialized' field to True.

    Args:
        cmap_id (str): The unique identifier of the concept map to initialize.

    Returns:
        None
    """

    connection = connection_pool_provider.get_connection()
    try:
        with connection.cursor() as cur:
            cur.execute("""UPDATE \"concept_map_metadata\" \
            SET \"initialized\" = TRUE WHERE \"concept_map_id\" = %s""", (cmap_id,))
            connection.commit()
    except Error as e:
        connection.rollback()
        raise RuntimeError("An error occurred while retrieving concept map metadata") from e
    finally:
        connection_pool_provider.put_connection(connection)

@app.task(bind=True)
def run_bg_task(self: Task, cmap_id: str):
    """Sets task progres in bg"""
    
    connection_pool_provider: SyncConnectionPoolProvider = SyncConnectionPoolProvider._instance

    progress = 0

    # retreive cmap metadata
    # for each seed_topic, generate new topics that are related to the seed topic
    # connect them to the seed topic

    while progress < 100:
        progress += 10  # Simulate progress increment
        self.update_state(state="PROGRESS", meta={"progress": progress})
        time.sleep(1)

    initialize_concept_map(cmap_id, connection_pool_provider)

    return "TASK DONE"
