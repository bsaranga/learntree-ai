"""Manages the Redis connection pool"""
import logging
import threading
import redis.asyncio as redis

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

class RedisManager:
    """Manages the Redis connection pool"""
    _instance = None
    _lock = threading.Lock()
    _redis_pool = None
    _client = None

    def __new__(cls, redis_url: str = None):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
                cls._instance._initialize(redis_url)
        return cls._instance

    def _initialize(self, redis_url: str):
        if not redis_url:
            raise ValueError("Redis URL must be provided on first instantiation.")
        logging.info("Initializing RedisManager with URL: %s", redis_url)
        self._redis_pool = redis.ConnectionPool.from_url(redis_url)
        self._client = redis.Redis(connection_pool=self._redis_pool)

    @classmethod
    def get_client(cls):
        """Returns the Redis client"""
        if cls._instance is None:
            raise RuntimeError("RedisManager is not initialized. Create an instance first.")
        return cls._instance._client

    async def close(self):
        """Cleans up the Redis connection pool"""
        if self._redis_pool:
            await self._redis_pool.disconnect()
