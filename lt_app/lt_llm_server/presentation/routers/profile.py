from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from application.repositories.AuditLogRepository import AuditLogRepository
from application.repositories.UserRepository import UserRepository
from core.interfaces.repositories.IAuditLogRepository import IAuditLogRepository
from core.interfaces.repositories.IUserRepository import IUserRepository
import jwt
import os
from datetime import datetime, timedelta

profile_router = APIRouter()

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request, auditlog_repo: IAuditLogRepository = Depends(AuditLogRepository)):
    user_id = request.state.user["id"]
    usage = await auditlog_repo.get_usage_by_user(user_id)
    return JSONResponse({"total_usage": '{:.8f}'.format(usage)})

@profile_router.post("/token", tags=["Usage"])
async def get_token(email: str, request: Request, user_repo: IUserRepository = Depends(UserRepository)):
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
        
        response = JSONResponse({"message": "Token set in cookie"})
        response.set_cookie(key="learntree_token", value=token, httponly=True, secure=True, samesite="Lax")
        return response
    else:
        return JSONResponse({"error": "User not found"}, status_code=404)