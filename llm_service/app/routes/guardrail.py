"""
Guard-rail router for input validation.
Validates prompts for nonsensical, obscene, command-like, or jailbreaking text.
"""
from fastapi import APIRouter, HTTPException
from app.services.models.guardrail import GuardrailRequest, GuardrailResponse, ValidationStatus
from app.services.guardrail_service import GuardrailService

router = APIRouter()

guardrail_service = GuardrailService()


@router.post("/validate", response_model=GuardrailResponse)
async def validate_prompt(request: GuardrailRequest) -> GuardrailResponse:
    """
    Validate a prompt for safety violations.

    Checks for:
    - Nonsensical text (gibberish, random characters)
    - Obscene/inappropriate content
    - Command-like text (system commands, shell commands)
    - Jailbreaking attempts (prompt injection, role-play exploits)

    Returns success if prompt is valid, error with message if invalid.
    """
    result = await guardrail_service.validate_prompt(request.prompt)

    if result.is_valid:
        return GuardrailResponse(
            status=ValidationStatus.VALID,
            message=result.message
        )
    else:
        return GuardrailResponse(
            status=ValidationStatus.INVALID,
            message=result.message,
            violation_type=result.violation_type
        )
