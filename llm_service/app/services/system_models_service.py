"""
System models service for providing model names used by system components.
Centralizes model configuration for guardrails and other system-level LLM operations.
"""


class SystemModelsService:
    """
    Service for retrieving model names used by system components.

    This service centralizes the configuration of models used for:
    - Guardrail validation
    - Other system-level LLM operations (future)
    """

    # Default model used for guardrail validation (matches BAML client configuration)
    _guardrail_model: str = "openai/gpt-oss-20b"

    def get_guardrail_model(self) -> str:
        """
        Get the model name used for guardrail validation.

        Returns:
            The model name string (e.g., "openai/gpt-oss-20b")
        """
        return self._guardrail_model
