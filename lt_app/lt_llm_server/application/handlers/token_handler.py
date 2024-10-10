import uuid
from uuid import UUID
from typing import Any, List, Optional
from langchain_core.outputs import LLMResult
from langchain_core.callbacks import AsyncCallbackHandler
from application.dtos.auditlog_dto import AuditLogDto
from application.repositories.AuditLogRepository import AuditLogRepository

class TokenUsageHandler(AsyncCallbackHandler):
    def __init__(self, user_id: str):
        self.user_id = user_id

    async def token_handler(self, response: LLMResult) -> None:
        
        auditlog_repo = AuditLogRepository()

        # write model usage to the database
        meta_data_id = str(uuid.uuid4())
        response_metadata = response.generations[0][0].model_dump()["message"]["response_metadata"]
        model_name = response_metadata["model_name"]
        token_usage = response_metadata["token_usage"]
        system_fingerptint = response_metadata["system_fingerprint"]
        output_tokens = int(token_usage["completion_tokens"])
        input_tokens = int(token_usage["prompt_tokens"])
        run_id = response.generations[0][0].model_dump()["message"]["id"]

        auditlog = AuditLogDto(meta_data_id, self.user_id, input_tokens, run_id, model_name, output_tokens, system_fingerptint)
        await auditlog_repo.save_auditlog(auditlog)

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