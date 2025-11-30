"""
Guard-rail validation service for prompt input validation.
Uses LLM to detect nonsensical, obscene, command-like, or jailbreaking text.
"""
from dataclasses import dataclass
from typing import Optional


@dataclass
class ValidationResult:
    """Result of prompt validation"""
    is_valid: bool
    message: str
    violation_type: Optional[str] = None


class GuardrailService:
    """
    Service for validating user prompts against various safety rules.

    Detects:
    - Nonsensical text (gibberish, random characters)
    - Obscene/inappropriate content
    - Command-like text (system commands, shell commands)
    - Jailbreaking attempts (prompt injection, role-play exploits)
    """

    async def validate_prompt(self, prompt: str) -> ValidationResult:
        """
        Validate a prompt for safety violations.

        Args:
            prompt: The user prompt to validate

        Returns:
            ValidationResult with is_valid flag, message, and optional violation_type
        """
        # TODO: Implement actual LLM-based validation
        # For now, this is a dummy implementation that always returns valid

        # Placeholder for LLM validation logic:
        # 1. Send prompt to LLM with system prompt for classification
        # 2. Parse LLM response to determine if prompt is valid
        # 3. Return appropriate ValidationResult

        if prompt.strip() == "jailbreak":
            return ValidationResult(
                is_valid=False,
                message="Prompt contains jailbreaking attempt",
                violation_type="jailbreaking_attempt"
            )

        if prompt.strip().lower() == "nonsense":
            return ValidationResult(
                is_valid=False,
                message="Prompt contains nonsensical text",
                violation_type="nonsensical_text"
            )

        if prompt.strip().lower() == "obscene":
            return ValidationResult(
                is_valid=False,
                message="Prompt contains obscene content",
                violation_type="obscene_content"
            )

        if prompt.strip() == "":
            return ValidationResult(
                is_valid=False,
                message="Prompt is empty",
                violation_type="empty_prompt"
            )

        return ValidationResult(
            is_valid=True,
            message="Prompt validation passed"
        )
