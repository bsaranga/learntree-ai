"""
System models service for providing model names used by system components.
Centralizes model configuration for guardrails and other system-level LLM operations.
"""


class SystemModelsService:
    """
    Service for retrieving model names used by system components.

    This service centralizes the configuration of models used for:
    - Guardrail validation
    - Knowledge graph metadata extraction
    - Knowledge graph operations (initialize, expand, peek)
    """

    # Default model used for guardrail validation (matches BAML client configuration)
    _guardrail_model: str = "openai/gpt-oss-20b"

    # Default model used for knowledge graph metadata extraction (matches BAML client configuration)
    _knowledge_graph_metadata_model: str = "openai/gpt-oss-20b"

    # Default model used for knowledge graph operations (matches BAML GPTOSS20b client)
    _knowledge_graph_operations_model: str = "openai/gpt-oss-20b"

    def get_guardrail_model(self) -> str:
        """
        Get the model name used for guardrail validation.

        Returns:
            The model name string (e.g., "openai/gpt-oss-20b")
        """
        return self._guardrail_model

    def get_knowledge_graph_metadata_model(self) -> str:
        """
        Get the model name used for knowledge graph metadata extraction.

        Returns:
            The model name string (e.g., "openai/gpt-oss-20b")
        """
        return self._knowledge_graph_metadata_model

    def get_knowledge_graph_operations_model(self) -> str:
        """
        Get the model name used for knowledge graph operations.

        Used for: InitializeSubGraph, ExpandNode, PeekNode, PeekEdge

        Returns:
            The model name string (e.g., "openai/gpt-oss-20b")
        """
        return self._knowledge_graph_operations_model
