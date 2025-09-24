#pylint: disable=line-too-long
"""
This file contains the router for the identity endpoints.
"""
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from application.dtos.application_user import ApplicationUserDTO
from application.repositories.user_repository import UserRepository

identity_router = APIRouter(prefix="/identity")

@identity_router.post("/applicationuser", tags=["Register Application User"])
async def register_application_user(user: ApplicationUserDTO, user_repo: UserRepository = Depends(UserRepository)):
    """
    Register a new application user.
    """
    try:
        existing_user = await user_repo.get_user_by_email(user.email)
        if existing_user:
            return JSONResponse({"error": "User with this email already exists"}, status_code=400)

        return await user_repo.register_user(user)
    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)
