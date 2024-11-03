"""
This module sets up a Celery application instance for the lt_llm_server.

The Celery instance is configured with a broker URL to manage task queues.

Attributes:
    app (Celery): The Celery application instance configured for the lt_llm_server.

"""
from celery import Celery

app = Celery(
    'lt_llm_server',
    broker='pyamqp://guest@localhost//',
    backend='rpc://',
    include=['infrastructure.bg_worker.tasks'])

app.conf.update(
    broker_connection_retry_on_startup=True,
)

if __name__ == '__main__':
    app.start()
