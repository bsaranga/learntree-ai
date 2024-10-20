"""
This file contains the router for the identity endpoints.
"""
import os
from datetime import datetime, timedelta
import jwt
from fastapi.responses import JSONResponse
from fastapi import APIRouter, Depends
from application.repositories.user_repository import UserRepository
from core.interfaces.repositories.user_repository_abstraction import IUserRepository

identity_router = APIRouter()

@identity_router.post("/token", tags=["Usage"])
async def get_token(email: str, json: bool, user_repo: IUserRepository = Depends(UserRepository)):
    """
    Get a token for the user with the given email.
    """
    user = await user_repo.get_user_by_email(email)

    auth_secret = os.getenv("AUTH_SECRET")
    audience = os.getenv("AUTH_AUDIENCE")
    issuer = os.getenv("AUTH_ISSUER")
    algorithm = "HS256"

    if user:
        payload = {
            "aud": audience,
            "iss": issuer,
            "id": user.entity_id,
            "name": user.name,
            "email": user.email,
            "image": user.image,
            "exp": datetime.now() + timedelta(hours=1)
        }

        token = jwt.encode(payload, auth_secret, algorithm=algorithm)

        if json:
            return JSONResponse({"token": token})

        response = JSONResponse({"message": "Token set in cookie"})

        response.set_cookie(
            key="learntree_token", value=token,
            httponly=True, secure=True, samesite="Lax")
        return response
    else:
        return JSONResponse({"error": "User not found"}, status_code=404)
