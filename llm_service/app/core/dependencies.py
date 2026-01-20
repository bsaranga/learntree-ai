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
from app.services.system_models_service import SystemModelsService
from app.services.application_models_service import ApplicationModelsService
from app.services.knowledge_graph_service import KnowledgeGraphService
from app.services.websocket_service import WebSocketService, get_websocket_service

# Re-export request context utilities for convenience
__all__ = [
    "get_db",
    "get_llm_audit_log_service",
    "get_guardrail_service",
    "get_model_pricing_service",
    "get_system_models_service",
    "get_application_models_service",
    "get_knowledge_graph_service",
    "get_ws_service",
    "get_request_context",
    "RequestContext",
    "extract_request_context",
]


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


async def get_llm_audit_log_service(
    db: AsyncSession = Depends(get_db),
    pricing_service: ModelPricingService = Depends(get_model_pricing_service),
    request_ctx: RequestContext = Depends(get_request_context),
) -> LLMAuditLogService:
    """
    FastAPI dependency for LLMAuditLogService.

    Usage in routes:
        from app.core.dependencies import get_llm_audit_log_service

        @router.post("/endpoint")
        async def endpoint(
            audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service)
        ):
            await audit_service.llm_audit_log(
                model_name="gpt-4",
                input_tokens=100,
                output_tokens=50,
            )
    """
    return LLMAuditLogService(db, pricing_service, request_ctx)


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


def get_system_models_service() -> SystemModelsService:
    """
    FastAPI dependency for SystemModelsService.

    Usage in routes:
        from app.core.dependencies import get_system_models_service

        @router.post("/endpoint")
        async def endpoint(
            system_models: SystemModelsService = Depends(get_system_models_service)
        ):
            model = system_models.get_guardrail_model()
    """
    return SystemModelsService()


def get_application_models_service() -> ApplicationModelsService:
    """
    FastAPI dependency for ApplicationModelsService.

    Usage in routes:
        from app.core.dependencies import get_application_models_service

        @router.post("/endpoint")
        async def endpoint(
            app_models: ApplicationModelsService = Depends(get_application_models_service)
        ):
            # Use app_models methods when implemented
            pass
    """
    return ApplicationModelsService()


async def get_knowledge_graph_service(
    db: AsyncSession = Depends(get_db),
) -> KnowledgeGraphService:
    """
    FastAPI dependency for KnowledgeGraphService.

    Usage in routes:
        from app.core.dependencies import get_knowledge_graph_service

        @router.post("/create")
        async def create_knowledge_graph(
            knowledge_graph_service: KnowledgeGraphService = Depends(get_knowledge_graph_service)
        ):
            metadata, usage = await knowledge_graph_service.extract_metadata(...)
            knowledge_graph = await knowledge_graph_service.create_knowledge_graph(...)
    """
    return KnowledgeGraphService(db)


def get_ws_service() -> WebSocketService:
    """
    FastAPI dependency for WebSocketService.

    Usage in routes:
        from app.core.dependencies import get_ws_service

        @router.post("/endpoint")
        async def endpoint(
            ws_service: WebSocketService = Depends(get_ws_service)
        ):
            await ws_service.notify_info(client_id, "Message")
    """
    return get_websocket_service()
