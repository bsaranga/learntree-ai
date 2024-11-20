"""
Dev routers for debugging and testing purposes.
"""
from fastapi import APIRouter

from application.services.memcache_service import MemCacheService

memcache_router = APIRouter()

@memcache_router.get("/dev/memcache", tags=["Mem Cache"])
async def get_memcache():
    """
    Gets all memcache keys, values.
    """
    memcache_service = MemCacheService()
    return memcache_service.__dict__
