"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from application.repositories.audit_log_repository import AuditLogRepository

profile_router = APIRouter()

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request, auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """
    Get the total usage of the user.
    """
    user_id = request.state.user["id"]
    model_usage = await auditlog_repo.get_usage_by_user(user_id)
    return JSONResponse({"total_usage": f"{model_usage}"})
