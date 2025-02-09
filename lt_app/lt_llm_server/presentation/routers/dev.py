"""
Dev routers for debugging and testing purposes.
"""
from fastapi import APIRouter

from application.services.memcache_service import MemCacheService

dev_router = APIRouter()

@dev_router.get("/dev/memcache", tags=["Mem Cache"])
async def get_memcache():
    """
    Gets all memcache keys, values.
    """
    memcache_service = MemCacheService()
    return memcache_service.__dict__

@dev_router.get("/health", tags=["Health"])
async def health():
    """
    Health check endpoint.
    """
    return {"status": "OK"}
