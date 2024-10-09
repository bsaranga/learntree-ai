import logging
from config import get_settings
from psycopg_pool import AsyncConnectionPool

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

logging.getLogger("psycopg.pool").setLevel(logging.INFO)

class AsyncConnectionPoolProvider:
    _instance = None
    _database_url = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(AsyncConnectionPoolProvider, cls).__new__(cls, *args, **kwargs)
            cls._database_url = get_settings().database_url
            logging.info(f"Created new pool instance with hash {cls._instance.__hash__()}")
        return cls._instance
    
    def __init__(self) -> None:
        if not hasattr(self, 'pool'):
            self.pool = AsyncConnectionPool(conninfo=self._database_url, open=False, name="llm_pool")
            logging.info("Connection pool initialized")

    async def open(self):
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
                await cur.execute("SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL READ COMMITTED")
    
    def get_connection(self):
        return self.pool.connection()
    
    async def put_connection(self, conn):
        await self.pool.putconn(conn)

    def is_pool_open(self) -> bool:
        return self.pool._opened
    
    def is_pool_closed(self) -> bool:
        return self.pool._closed

    async def close(self):
        print("Closing connection pool")
        await self.pool.close()
    
    @classmethod
    def destroy_instance(cls):
        cls._instance = None
        cls._database_url = None
        logging.info("Destroyed pool instance")