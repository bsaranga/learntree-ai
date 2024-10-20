from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from application.repositories.AuditLogRepository import AuditLogRepository
from core.interfaces.repositories.IAuditLogRepository import IAuditLogRepository

profile_router = APIRouter()

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request, auditlog_repo: IAuditLogRepository = Depends(AuditLogRepository)):
    user_id = request.state.user["id"]
    usage = await auditlog_repo.get_usage_by_user(user_id)
    return JSONResponse({"total_usage": '{:.8f}'.format(usage)})

@profile_router.post("/token", tags=["Usage"])
async def get_token(email: str, request: Request):
    print(email)
    return JSONResponse({"message": "Not implemented yet"}, status_code=501)