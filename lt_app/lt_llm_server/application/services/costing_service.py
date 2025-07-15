from typing import Optional
from baml_py import Collector
from application.repositories.audit_log_repository import AuditLogRepository
from core.entities.auditlog import AuditLog
from openai.types.chat import ChatCompletionChunk

class CostingService:
    def __init__(self, baml_collector: Optional[Collector] = None):
        self.audit_log_repository = AuditLogRepository()
        self.baml_collector = baml_collector

    async def record_usage(self, model: str, user_id: str):
        if self.baml_collector is not None:
            input_tokens = self.baml_collector.usage.input_tokens
            output_tokens = self.baml_collector.usage.output_tokens
            if input_tokens is None or output_tokens is None:
                raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
            else:
                auditlog = AuditLog(input_tokens, "/graph/init", model, output_tokens, "")
                await self.audit_log_repository.save_auditlog(user_id, auditlog)
        else:
            raise ValueError("BAML collector is not initialized. Please provide a valid collector instance.")
        
    async def record_usage_w_chunk(self, model: str, user_id: str, chunk: ChatCompletionChunk):
        if (chunk is not None and chunk.usage is not None):
            input_tokens = chunk.usage.prompt_tokens
            output_tokens = chunk.usage.completion_tokens
            if input_tokens is None or output_tokens is None:
                raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
            else:
                auditlog = AuditLog(input_tokens, f"/graph/edge/peek", model, output_tokens, "")
                await self.audit_log_repository.save_auditlog(user_id, auditlog)
