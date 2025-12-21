"""
FastAPI dependency injection utilities.
"""
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends

from app.core.database import get_db
from app.core.request_context import (
    RequestContext,
    get_request_context,
    extract_request_context,
)
from app.services.llm_audit_log_service import LLMAuditLogService
from app.services.guardrail_service import GuardrailService
from app.services.model_pricing_service import ModelPricingService

# Re-export request context utilities for convenience
__all__ = [
    "get_db",
    "get_llm_audit_log_service",
    "get_guardrail_service",
    "get_model_pricing_service",
    "get_request_context",
    "RequestContext",
    "extract_request_context",
]


async def get_llm_audit_log_service(
    db: AsyncSession = Depends(get_db),
) -> LLMAuditLogService:
    """
    FastAPI dependency for LLMAuditLogService.

    Usage in routes:
        from app.core.dependencies import get_llm_audit_log_service

        @router.post("/endpoint")
        async def endpoint(
            audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service)
        ):
            await audit_service.log_successful_request(...)
    """
    return LLMAuditLogService(db)


async def get_guardrail_service() -> GuardrailService:
    """
    FastAPI dependency for GuardrailService.

    Usage in routes:
        from app.core.dependencies import get_guardrail_service

        @router.post("/validate")
        async def validate(
            guardrail_service: GuardrailService = Depends(get_guardrail_service)
        ):
            result, usage = await guardrail_service.validate_prompt(...)
    """
    return GuardrailService()


async def get_model_pricing_service(
    db: AsyncSession = Depends(get_db),
) -> ModelPricingService:
    """
    FastAPI dependency for ModelPricingService.

    Usage in routes:
        from app.core.dependencies import get_model_pricing_service

        @router.post("/endpoint")
        async def endpoint(
            pricing_service: ModelPricingService = Depends(get_model_pricing_service)
        ):
            cost = await pricing_service.calculate_cost("model-name", 100, 50)
    """
    return ModelPricingService(db)
