from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from application.repositories.AuditLogRepository import AuditLogRepository

profile_router = APIRouter()
auditlog_repo = AuditLogRepository()

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request):
    user_id = request.state.user["id"]
    usage = await auditlog_repo.get_usage_by_user(user_id)
    return JSONResponse({"total_usage": '{:.8f}'.format(usage)})