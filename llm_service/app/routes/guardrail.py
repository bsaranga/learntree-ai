"""
Guard-rail router for input validation.
Validates prompts for nonsensical, obscene, command-like, or jailbreaking text.
"""
from fastapi import APIRouter, HTTPException
from app.services.models.guardrail import GuardrailRequest, GuardrailResponse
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
            status=True
        )
    else:
        return GuardrailResponse(
            status=False,
            message=guardrail_service.get_validation_message(result.violation_type),
            violation_type=result.violation_type
        )
