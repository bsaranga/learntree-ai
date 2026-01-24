"""
Health check routes
"""
from fastapi import APIRouter

from app.core.config import settings
from app.core.database import execute_query_one

router = APIRouter()


@router.get("/health")
async def health_check():
    """Basic health check endpoint"""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": "1.0.0"
    }


@router.get("/health/db")
async def database_health_check():
    """Database health check endpoint"""
    try:
        await execute_query_one("SELECT 1 as check")
        return {
            "status": "healthy",
            "database": "connected"
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }
