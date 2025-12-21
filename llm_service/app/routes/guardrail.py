"""
Guard-rail router for input validation.
Validates prompts for nonsensical, obscene, command-like, or jailbreaking text.
"""
from fastapi import APIRouter, Depends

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

# Model name used by the guardrail validation (matches BAML client configuration)
GUARDRAIL_MODEL_NAME = "openai/gpt-oss-20b"


@router.post("/validate", response_model=GuardrailResponse)
async def validate_prompt(
    request: GuardrailRequest,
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
    cost = await pricing_service.calculate_cost(
        model_name=GUARDRAIL_MODEL_NAME,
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
        model=GUARDRAIL_MODEL_NAME,
        ip_address=request_ctx.ip_address,
        user_agent=request_ctx.user_agent,
        correlation_id=request_ctx.correlation_id,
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
