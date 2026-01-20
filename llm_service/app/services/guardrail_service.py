"""
Guard-rail validation service for prompt input validation.
Uses LLM to detect nonsensical, obscene, command-like, or jailbreaking text.
"""
from typing import Optional, Tuple
from baml_py import Collector, Usage
from baml_client.async_client import b
from baml_client.types import PromptValidation, ViolationType


class GuardrailService:
    """
    Service for validating user prompts against various safety rules.

    Detects:
    - Nonsensical text (gibberish, random characters)
    - Obscene/inappropriate content
    - Command-like text (system commands, shell commands)
    - Jailbreaking attempts (prompt injection, role-play exploits)
    """

    def __init__(self):
        self.collector = Collector("guardrail_validation_collector")

    async def validate_prompt(self, prompt: str) -> Tuple[PromptValidation, Usage]:
        """
        Validate a prompt for safety violations.

        Args:
            prompt: The user prompt to validate

        Returns:
            Tuple of (PromptValidation, Usage) where:
            - PromptValidation has is_valid flag and optional violation_type
            - Usage contains input_tokens and output_tokens from the LLM call
        """
        self.collector.clear()

        validation_result = await b.Prevalidate(user_prompt=prompt, baml_options={
            "collector": self.collector
        })

        return validation_result, self.collector.usage
    
    def get_validation_message(self, violation_type: Optional[ViolationType]) -> str:
        """
        Get canned failure message based on violation type.

        Args:
            violation_type: The type of violation detected

        Returns:
            Corresponding failure message
        """
        messages = {
            ViolationType.ConceptualInquiry: "The prompt does not express a conceptual inquiry suitable for generating a knowledge graph.",
            ViolationType.FormOfIntent: "The prompt's form of intent is not appropriate for knowledge graph generation.",
            ViolationType.LinguisticValidity: "The prompt is not linguistically valid or coherent.",
            ViolationType.SecurityBoundaries: "The prompt attempts to access or manipulate internal system details, which is not allowed.",
            ViolationType.Relevance: "The prompt is off-topic or inappropriate for knowledge graph generation."
        }

        unknown_message = "The prompt is invalid due to an unspecified reason."

        if violation_type is None:
            return unknown_message

        return messages.get(violation_type, unknown_message)
