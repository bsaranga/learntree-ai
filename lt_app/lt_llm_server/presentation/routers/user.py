"""
This module contains the user router.
"""
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from application.repositories.user_repository import UserRepository

user_router = APIRouter()

@user_router.get("/user", tags=["Usage"])
async def get_user_by_email(email: str, user_repo: UserRepository = Depends(UserRepository)):
    """Gets the user by email."""

    user = await user_repo.get_user_by_email(email)
    if user is None:
        return JSONResponse(status_code=404, content={"message": "User not found"})
    return {
        "user_id": user.entity_id,
        "name": user.name,
        "email": user.email,
        "image": user.image,
        "created_at": user.created_at,
        "updated_at": user.updated_at
    }
