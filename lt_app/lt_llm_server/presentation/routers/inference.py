"""This module contains REST endpoints for LLM inference calls"""
from fastapi import APIRouter


inference_router = APIRouter()

@inference_router.get("/inf/test", tags=["Inference"])
async def test_inference():
    """Test endpoint for inference router."""
    return {"message": "Inference router is working."}
