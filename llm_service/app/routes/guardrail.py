"""
Guard-rail router for input validation.
Validates prompts for nonsensical, obscene, command-like, or jailbreaking text.
"""
from fastapi import APIRouter, BackgroundTasks, Depends

from app.core.dependencies import (
    get_guardrail_service,
    get_llm_audit_log_service,
    get_system_models_service,
)
from app.services.system_models_service import SystemModelsService
from app.services.models.guardrail import GuardrailRequest, GuardrailResponse
from app.services.guardrail_service import GuardrailService
from app.services.llm_audit_log_service import LLMAuditLogService

router = APIRouter()

@router.post("/validate", response_model=GuardrailResponse)
async def validate_prompt(
    request: GuardrailRequest,
    background_tasks: BackgroundTasks,
    guardrail_service: GuardrailService = Depends(get_guardrail_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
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
        audit_service.llm_audit_log,
        model_name=system_models.get_guardrail_model(),
        input_tokens=input_tokens,
        output_tokens=output_tokens,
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
