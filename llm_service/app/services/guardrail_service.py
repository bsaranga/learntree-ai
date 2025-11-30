"""
Guard-rail validation service for prompt input validation.
Uses LLM to detect nonsensical, obscene, command-like, or jailbreaking text.
"""
from typing import Optional
from baml_py import Collector
from baml_client.async_client import b
from baml_client.types import PromptValidation

collector = Collector("guardrail_validation_collector")

class GuardrailService:
    """
    Service for validating user prompts against various safety rules.

    Detects:
    - Nonsensical text (gibberish, random characters)
    - Obscene/inappropriate content
    - Command-like text (system commands, shell commands)
    - Jailbreaking attempts (prompt injection, role-play exploits)
    """

    async def validate_prompt(self, prompt: str) -> PromptValidation:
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

        validation_result = await b.Prevalidate(user_prompt=prompt, baml_options={
            "collector": collector
        })

        return validation_result
    
    def get_validation_message(self, violation_type: Optional[str]) -> str:
        """
        Get canned failure message based on violation type.

        Args:
            violation_type: The type of violation detected

        Returns:
            Corresponding failure message
        """
        messages = {
            "conceptual_inquiry": "The prompt does not express a conceptual inquiry suitable for generating a concept map.",
            "form_of_intent": "The prompt's form of intent is not appropriate for concept map generation.",
            "linguistic_validity": "The prompt is not linguistically valid or coherent.",
            "security_boundaries": "The prompt attempts to access or manipulate internal system details, which is not allowed.",
            "relevance": "The prompt is off-topic or inappropriate for concept map generation."
        }

        unknown_message = "The prompt is invalid due to an unspecified reason."

        if violation_type is None:
            return unknown_message

        return messages.get(violation_type, unknown_message)
