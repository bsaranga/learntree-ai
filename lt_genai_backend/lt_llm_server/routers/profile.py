from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

profile_router = APIRouter()

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request):
    user_id = request.state.user["id"]
    return JSONResponse({"message": user_id})