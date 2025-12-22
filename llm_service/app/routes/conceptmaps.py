"""
Concept maps router for creating concept maps with AI-generated metadata.
"""
from fastapi import APIRouter, Depends, BackgroundTasks

from app.core.dependencies import (
    get_concept_map_service,
    get_llm_audit_log_service,
    get_model_pricing_service,
    get_system_models_service,
    get_request_context,
    RequestContext,
)
from app.services.system_models_service import SystemModelsService
from app.services.models.conceptmap import ConceptMapRequest, ConceptMapResponse
from app.services.concept_map_service import ConceptMapService
from app.services.llm_audit_log_service import LLMAuditLogService
from app.services.model_pricing_service import ModelPricingService

router = APIRouter()


async def llm_audit_log(
    pricing_service: ModelPricingService,
    audit_service: LLMAuditLogService,
    request_ctx: RequestContext,
    model_name: str,
    input_tokens: int,
    output_tokens: int,
) -> None:
    """Background task to calculate cost and log audit entry."""
    cost = await pricing_service.calculate_cost(
        model_name=model_name,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
    )

    await audit_service.log_request(
        user_id=request_ctx.user_id,
        endpoint=request_ctx.endpoint,
        http_method=request_ctx.http_method,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        cost=cost,
        model=model_name,
        ip_address=request_ctx.ip_address,
        user_agent=request_ctx.user_agent,
        correlation_id=request_ctx.correlation_id,
    )


@router.post("/create", response_model=ConceptMapResponse)
async def create_concept_map(
    request: ConceptMapRequest,
    background_tasks: BackgroundTasks,
    request_ctx: RequestContext = Depends(get_request_context),
    concept_map_service: ConceptMapService = Depends(get_concept_map_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    pricing_service: ModelPricingService = Depends(get_model_pricing_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
) -> ConceptMapResponse:
    """
    Create a new concept map with AI-generated metadata.

    Extracts:
    - A title for the concept map based on the user prompt
    - Field/discipline tags for categorization

    Stores the concept map in the database and returns the created record.
    """
    metadata, usage = await concept_map_service.extract_metadata(request.user_prompt)

    input_tokens = usage.input_tokens or 0
    output_tokens = usage.output_tokens or 0

    background_tasks.add_task(
        llm_audit_log,
        pricing_service,
        audit_service,
        request_ctx,
        system_models.get_concept_map_metadata_model(),
        input_tokens,
        output_tokens,
    )

    concept_map = await concept_map_service.create_concept_map(
        concept_map_id=request.concept_map_id,
        user_id=request_ctx.user_id,
        user_prompt=request.user_prompt,
        metadata=metadata,
    )

    return ConceptMapResponse(
        id=concept_map.Id,
        name=concept_map.Name,
        user_prompt=request.user_prompt,
        field_tags=metadata.field_tags,
    )
