import os
import jwt
from datetime import datetime, timedelta
from fastapi.responses import JSONResponse
from fastapi import APIRouter, Depends, Request
from application.repositories.UserRepository import UserRepository
from core.interfaces.repositories.IUserRepository import IUserRepository

identity_router = APIRouter()

@identity_router.post("/token", tags=["Usage"])
async def get_token(email: str, json: bool, request: Request, user_repo: IUserRepository = Depends(UserRepository)):
    user = await user_repo.get_user_by_email(email)
    
    AUTH_SECRET = os.getenv("AUTH_SECRET")
    AUDIENCE = os.getenv("AUTH_AUDIENCE")
    ISSUER = os.getenv("AUTH_ISSUER")
    ALGORITHM = "HS256"

    if user:
        payload = {
            "aud": AUDIENCE,
            "iss": ISSUER,
            "id": user.entity_id,
            "name": user.name,
            "email": user.email,
            "image": user.image,
            "exp": datetime.now() + timedelta(hours=1)
        }

        token = jwt.encode(payload, AUTH_SECRET, algorithm=ALGORITHM)
        
        if json:
            return JSONResponse({"token": token})
        
        response = JSONResponse({"message": "Token set in cookie"})
        response.set_cookie(key="learntree_token", value=token, httponly=True, secure=True, samesite="Lax")
        return response
    else:
        return JSONResponse({"error": "User not found"}, status_code=404)