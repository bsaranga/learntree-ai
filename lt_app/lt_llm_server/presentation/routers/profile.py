from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from application.repositories.AuditLogRepository import AuditLogRepository

profile_router = APIRouter()
auditlog_repo = AuditLogRepository()

async def get_usage(user_id: str) -> float:
    return auditlog_repo.get_usage_by_user(user_id)

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request):
    user_id = request.state.user["id"]
    usage = await get_usage(user_id)
    return JSONResponse({"total_usage": '{:.8f}'.format(usage)})