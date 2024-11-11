"""
This module sets up a Celery application instance for the lt_llm_server.

The Celery instance is configured with a broker URL to manage task queues.

Attributes:
    app (Celery): The Celery application instance configured for the lt_llm_server.

"""
import asyncio
from celery import Celery
from celery.signals import worker_process_init, worker_process_shutdown

from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
from infrastructure.database.syncpoolprovider import SyncConnectionPoolProvider

app = Celery(
    'lt_llm_server',
    broker='pyamqp://guest@localhost//',
    backend='rpc://',
    include=['infrastructure.bg_worker.tasks'])

app.conf.update(
    broker_connection_retry_on_startup=True,
)

#global event loop
celery_event_loop = asyncio.new_event_loop()
asyncio.set_event_loop(celery_event_loop)

#global connection_pool_provider
connection_pool_provider: SyncConnectionPoolProvider = None
async_connection_pool_provider: AsyncConnectionPoolProvider = None

def initialize_global_sync_connection_pool_provider():
    """
    Initializes the global connection pool provider.

    Returns:
        None

    """
    global connection_pool_provider
    connection_pool_provider = SyncConnectionPoolProvider()
    connection_pool_provider.open()
    connection_pool_provider.init_connection()

def close_global_sync_connection_pool_provider():
    """
    Closes the global connection pool provider.

    Returns:
        None

    """
    global connection_pool_provider
    if connection_pool_provider is not None:
        connection_pool_provider.close()

async def initialize_global_async_connection_pool_provider():
    """
    Initializes the global async connection pool provider.

    Returns:
        None

    """
    global async_connection_pool_provider
    async_connection_pool_provider = AsyncConnectionPoolProvider()
    await async_connection_pool_provider.open()
    await async_connection_pool_provider.init_connection()

async def close_global_async_connection_pool_provider():
    """
    Closes the global async connection pool provider.

    Returns:
        None

    """
    global async_connection_pool_provider
    if async_connection_pool_provider is not None:
        await async_connection_pool_provider.close()

@worker_process_init.connect
def on_worker_process_init(**kwargs):
    """
    Things to do when a worker process is initialized.

    Args:
        **kwargs: Arbitrary keyword arguments.

    Returns:
        None

    """
    #initialize_global_sync_connection_pool_provider()
    global celery_event_loop
    celery_event_loop.run_until_complete(initialize_global_async_connection_pool_provider())

    all_tasks = asyncio.all_tasks(celery_event_loop)
    for task in all_tasks:
        print(task.get_name())

@worker_process_shutdown.connect
def on_worker_process_shutdown(**kwargs):
    """
    Things to do when a worker process is shut down.

    Args:
        **kwargs: Arbitrary keyword arguments.

    Returns:
        None

    """
    #close_global_sync_connection_pool_provider()
    global celery_event_loop
    print('---closing global async connection pool provider---')
    celery_event_loop.run_until_complete(close_global_async_connection_pool_provider())

    print('---closing celery event loop---')
    celery_event_loop.stop()
    celery_event_loop.close()

if __name__ == '__main__':
    app.start()
