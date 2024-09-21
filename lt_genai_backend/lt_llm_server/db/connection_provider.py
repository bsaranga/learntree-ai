from config import get_settings
from psycopg_pool import AsyncConnectionPool

class AsyncConnectionPoolProvider:
    _instance = None
    _database_url = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(AsyncConnectionPoolProvider, cls).__new__(cls, *args, **kwargs)
            cls._database_url = get_settings().database_url
        return cls._instance
    
    def __init__(self) -> None:
        if not hasattr(self, 'pool'):
            self.pool = AsyncConnectionPool(conninfo=self._database_url, open=False)

    async def open(self):
        await self.pool.open()

    async def init_connection(self) -> None:
        async with await self.pool.getconn() as conn:
            async with conn.cursor() as cur:
                await cur.execute("SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL READ COMMITTED")
    
    async def get_connection(self):
        return await self.pool.getconn()
    
    async def put_connection(self, conn):
        await self.pool.putconn(conn)

    async def close(self):
        print("Closing connection pool")
        await self.pool.close()