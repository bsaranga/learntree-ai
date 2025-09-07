"""
Dev routers for debugging and testing purposes.
"""
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from application.services.memcache_service import MemCacheService
from infrastructure.websockets.ConnectionManager import websocket_connection_manager_instance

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

@dev_router.get("/test_message", tags=["Health"])
async def test_message(request: Request):
    """
    Test message endpoint.
    """
    try:
        user_id = request.state.user["id"]
        await websocket_connection_manager_instance.send_to(user_id, "Hello, World!")
        return {"message": "Hello, World!"}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"message": "Error sending message", "error": str(e)}
        )