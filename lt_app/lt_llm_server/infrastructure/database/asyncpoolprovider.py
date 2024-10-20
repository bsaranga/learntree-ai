# pylint: disable=protected-access
"""
Implements the AsyncConnectionPoolProvider class, which is 
a singleton class that provides a single instance of an
asyncpg connection pool for the application to use.
"""
import logging
from psycopg_pool import AsyncConnectionPool
from config import get_settings

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

logging.getLogger("psycopg.pool").setLevel(logging.INFO)

class AsyncConnectionPoolProvider:
    """
    Singleton class that provides a single instance of an asyncpg connection pool.
    """
    _instance = None
    _database_url = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(AsyncConnectionPoolProvider, cls).__new__(cls, *args, **kwargs)
            cls._database_url = get_settings().database_url
            logging.info("Created new pool instance with hash: %s", cls._instance.__hash__())
        return cls._instance

    def __init__(self) -> None:
        if not hasattr(self, 'pool'):
            self.pool = AsyncConnectionPool(
                conninfo=self._database_url, open=False, name="llm_pool")
            logging.info("Connection pool initialized")

    async def open(self):
        """
        Opens the connection pool.
        """
        await self.pool.open()
        logging.info("Connection pool opened")

    async def init_connection(self) -> None:
        """
        Initializes a connection to the database by waiting for the connection pool to be ready,
        obtaining a connection from the pool, and setting the transaction isolation level to 
        READ COMMITTED for the session.

        This method ensures that the connection is properly configured before it is used for 
        any database operations.

        Returns:
            None
        """
        await self.pool.wait()
        async with self.pool.connection() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    "SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL READ COMMITTED"
                )

    def get_connection(self):
        """
        Returns a connection from the connection pool.
        """
        return self.pool.connection()

    async def put_connection(self, conn):
        """
        Puts a connection back into the connection pool.
        """
        await self.pool.putconn(conn)

    def is_pool_open(self) -> bool:
        """
        Returns True if the connection pool is open, False otherwise.
        """
        return self.pool._opened

    def is_pool_closed(self) -> bool:
        """
        Returns True if the connection pool is closed, False otherwise.
        """
        return self.pool._closed

    async def close(self):
        """
        Closes the connection pool.
        """
        print("Closing connection pool")
        await self.pool.close()

    @classmethod
    def destroy_instance(cls):
        """
        Destroys the pool instance.
        """
        cls._instance = None
        cls._database_url = None
        logging.info("Destroyed pool instance")
