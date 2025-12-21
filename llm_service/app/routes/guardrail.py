"""
Guard-rail router for input validation.
Validates prompts for nonsensical, obscene, command-like, or jailbreaking text.
"""
import asyncio

from fastapi import APIRouter, Depends, BackgroundTasks

from app.core.dependencies import (
    get_guardrail_service,
    get_llm_audit_log_service,
    get_model_pricing_service,
    get_request_context,
    RequestContext,
)
from app.services.models.guardrail import GuardrailRequest, GuardrailResponse
from app.services.guardrail_service import GuardrailService
from app.services.llm_audit_log_service import LLMAuditLogService
from app.services.model_pricing_service import ModelPricingService

router = APIRouter()


def log_audit_with_cost(
    pricing_service: ModelPricingService,
    audit_service: LLMAuditLogService,
    request_ctx: RequestContext,
    model_name: str,
    input_tokens: int,
    output_tokens: int,
) -> None:
    """Background task to calculate cost and log audit entry."""

    async def _async_log() -> None:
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

    asyncio.run(_async_log())

# Model name used by the guardrail validation (matches BAML client configuration)
GUARDRAIL_MODEL_NAME = "openai/gpt-oss-20b"


@router.post("/validate", response_model=GuardrailResponse)
async def validate_prompt(
    request: GuardrailRequest,
    background_tasks: BackgroundTasks,
    request_ctx: RequestContext = Depends(get_request_context),
    guardrail_service: GuardrailService = Depends(get_guardrail_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    pricing_service: ModelPricingService = Depends(get_model_pricing_service),
) -> GuardrailResponse:
    """
    Validate a prompt for safety violations.

    Checks for:
    - Nonsensical text (gibberish, random characters)
    - Obscene/inappropriate content
    - Command-like text (system commands, shell commands)
    - Jailbreaking attempts (prompt injection, role-play exploits)

    Returns success if prompt is valid, error with message if invalid.
    """
    result, usage = await guardrail_service.validate_prompt(request.prompt)

    input_tokens = usage.input_tokens or 0
    output_tokens = usage.output_tokens or 0

    background_tasks.add_task(
        log_audit_with_cost,
        pricing_service,
        audit_service,
        request_ctx,
        GUARDRAIL_MODEL_NAME,
        input_tokens,
        output_tokens,
    )

    if result.is_valid:
        return GuardrailResponse(
            status=True
        )
    else:
        return GuardrailResponse(
            status=False,
            message=guardrail_service.get_validation_message(result.violation_type),
            violation_type=result.violation_type
        )
