"""
This module sets up a Celery application instance for the lt_llm_server.

The Celery instance is configured with a broker URL to manage task queues.

Attributes:
    app (Celery): The Celery application instance configured for the lt_llm_server.

"""
from celery import Celery
from celery.signals import worker_process_init, worker_process_shutdown

from infrastructure.database.syncpoolprovider import SyncConnectionPoolProvider

app = Celery(
    'lt_llm_server',
    broker='pyamqp://guest@localhost//',
    backend='rpc://',
    include=['infrastructure.bg_worker.tasks'])

app.conf.update(
    broker_connection_retry_on_startup=True,
)

connection_pool_provider: SyncConnectionPoolProvider = None

@worker_process_init.connect
def init_connection_pool_provider(**kwargs):
    """
    Initializes the connection pool provider when a worker process is started.

    Args:
        **kwargs: Arbitrary keyword arguments.

    Returns:
        None

    """
    global connection_pool_provider
    connection_pool_provider = SyncConnectionPoolProvider()
    connection_pool_provider.open()
    connection_pool_provider.init_connection()

@worker_process_shutdown.connect
def close_connection_pool_provider(**kwargs):
    """
    Closes the connection pool provider when a worker process is shut down.

    Args:
        **kwargs: Arbitrary keyword arguments.

    Returns:
        None

    """
    global connection_pool_provider
    if connection_pool_provider is not None:
        connection_pool_provider.close()

if __name__ == '__main__':
    app.start()
