#pylint: disable=line-too-long
"""
This file contains the router for the identity endpoints.
"""
import os
from datetime import datetime, timedelta
import jwt
from fastapi.responses import JSONResponse
from fastapi import APIRouter, Depends
from application.repositories.user_repository import UserRepository
from common.identity_utils import generate_password_hash, verify_password

identity_router = APIRouter()

@identity_router.post("/token", tags=["Usage"])
async def get_token(email: str, json: bool, user_repo: UserRepository = Depends(UserRepository)):
    """
    Get a token for the user with the given email.
    """
    user = await user_repo.get_user_by_email(email)

    auth_secret = os.getenv("AUTH_SECRET")
    audience = os.getenv("AUTH_AUDIENCE")
    issuer = os.getenv("AUTH_ISSUER")
    algorithm = "HS256"
    
    if auth_secret is None:
        return JSONResponse({"error": "AUTH_SECRET not set"}, status_code=500)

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
            httponly=True, secure=True, samesite="lax")
        return response
    else:
        return JSONResponse({"error": "User not found"}, status_code=404)

@identity_router.post("/setpw", tags=["Password Setter"])
async def set_password(email: str, password: str, user_repo: UserRepository = Depends(UserRepository)):
    """
    Set the password for the user with the given email.
    """
    user = await user_repo.get_user_by_email(email)

    if user:
        return await user_repo.set_password(
            user.entity_id, generate_password_hash(bytes(password, 'utf-8')))
    else:
        return JSONResponse({"error": "User not found"}, status_code=404)

@identity_router.post("/auth_cred", tags=["Authenticate with credentials"])
async def auth_with_credentials(email: str, password: str, user_repo: UserRepository = Depends(UserRepository)):
    """
    Authenticate the user with the given email and password.
    """
    user = await user_repo.get_user_by_email(email)

    if user:
        pw_hash = user.password_hash
        if verify_password(pw_hash, password):
            auth_secret = os.getenv("AUTH_SECRET")
            audience = os.getenv("AUTH_AUDIENCE")
            issuer = os.getenv("AUTH_ISSUER")
            algorithm = "HS256"
            
            if auth_secret is None:
                return JSONResponse({"error": "AUTH_SECRET not set"}, status_code=500)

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

            return JSONResponse({"token": token})
    else:
        return JSONResponse({"error": "User not found"}, status_code=404)

    return JSONResponse({"error": "Password verification failed"}, status_code=400)
