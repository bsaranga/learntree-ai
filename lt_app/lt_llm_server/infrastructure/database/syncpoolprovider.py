"""
Implements the SyncConnectionPoolProvider class, which is 
a singleton class that provides a single instance of a
psycopg2 connection pool for the application to use.
"""

import logging
from psycopg_pool import ConnectionPool
from config import get_settings

# pylint: disable=protected-access

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

logging.getLogger("psycopg.pool").setLevel(logging.INFO)

class SyncConnectionPoolProvider:
    """
    Singleton class that provides a single instance of a psycopg2 connection pool.
    """
    _instance = None
    _database_url = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(SyncConnectionPoolProvider, cls).__new__(cls, *args, **kwargs)
            cls._database_url = get_settings().database_url
            logging.info("Created new pool instance with hash: %s", cls._instance.__hash__())
        return cls._instance

    def __init__(self) -> None:
        if not hasattr(self, 'pool'):
            self.pool = ConnectionPool(
                conninfo=self._database_url,
                open=False,
                name="llm_pool_sync_worker")
            logging.info("Connection pool initialized")

    def init_connection(self) -> None:
        """
        Initializes a connection to the database by waiting for the connection pool to be ready,
        obtaining a connection from the pool, and setting the transaction isolation level to 
        READ COMMITTED for the session.

        This method ensures that the connection is properly configured before it is used for 
        any database operations.

        Returns:
            None
        """
        self.pool.wait()
        with self.pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL READ COMMITTED"
                )

    def get_connection(self):
        """
        Returns a connection from the connection pool.
        """
        return self.pool.getconn()

    def put_connection(self, conn):
        """
        Puts a connection back into the connection pool.
        """
        self.pool.putconn(conn)

    def is_pool_open(self) -> bool:
        """
        Returns True if the connection pool is open, False otherwise.
        """
        return not self.pool.closed

    def is_pool_closed(self) -> bool:
        """
        Returns True if the connection pool is closed, False otherwise.
        """
        return self.pool.closed

    def open(self):
        """
        Opens the connection pool.
        """
        self.pool.open()
        logging.info("Connection pool opened")

    def close(self):
        """
        Closes the connection pool.
        """
        print("Closing connection pool")
        self.pool.close()

    @classmethod
    def destroy_instance(cls):
        """
        Destroys the pool instance.
        """
        cls._instance = None
        cls._database_url = None
        logging.info("Destroyed pool instance")
