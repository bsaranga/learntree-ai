"""
This module contains the TokenUsageHandler class 
which is responsible for handling the token usage of the model.
"""
from uuid import UUID
from typing import Any, List, Optional
from langchain_core.messages import BaseMessage
from langchain_core.outputs import LLMResult
from langchain_core.callbacks import AsyncCallbackHandler
from core.entities.auditlog import AuditLog
from application.repositories.audit_log_repository import AuditLogRepository

class TokenUsageHandler(AsyncCallbackHandler):
    """
    This class is responsible for handling the token usage of the model.
    """
    def __init__(self, user_id: str):
        self.user_id = user_id

    async def token_handler(self, response: LLMResult) -> None:
        """
        Handles the token usage of the model.
        """
        auditlog_repo = AuditLogRepository()

        # write model usage to the database
        response_metadata = response.generations[0][0].model_dump()["message"]["response_metadata"]
        model_name = response_metadata["model_name"]
        token_usage = response_metadata.get("token_usage", {})
        if token_usage:
            system_fingerptint = response_metadata["system_fingerprint"]
            output_tokens = int(token_usage["completion_tokens"])
            input_tokens = int(token_usage["prompt_tokens"])
            run_id = response.generations[0][0].model_dump()["message"]["id"]

            print(f"Auditing token usage. run_id: {run_id}")
            auditlog = AuditLog(input_tokens, run_id, model_name, output_tokens, system_fingerptint)
            await auditlog_repo.save_auditlog(self.user_id, auditlog)
        else:
            print("Token usage not found in the response metadata.")

    async def on_chat_model_start(
            self,
            serialized: dict[str, Any],
            messages: List[List[BaseMessage]],
            *,
            run_id: UUID,
            parent_run_id: UUID | None = None,
            tags: List[str] | None = None,
            metadata: dict[str, Any] | None = None,
            **kwargs: Any
        ) -> Any:
        print("Chat model started...")

    async def on_llm_end(
        self,
        response: LLMResult,
        *,
        run_id: UUID,
        parent_run_id: Optional[UUID] = None,
        tags: Optional[List[str]] = None,
        **kwargs: Any,
    ) -> None:
        await self.token_handler(response)
