from typing import Any
from common.BaseEntity import BaseEntity
from core.entities.AuditLog import AuditLog

class AuditLog(BaseEntity):
    def __init__(self, user_id: str, input_tokens: int, 
        llm_run_id:str, model_name: str, output_tokens: int,
        system_fingerprint: str):
        super().__init__()
        self.user_id = user_id
        self.input_tokens = input_tokens
        self.llm_run_id = llm_run_id
        self.model_name = model_name
        self.output_tokens = output_tokens
        self.system_fingerprint = system_fingerprint

    @classmethod
    def from_dto(cls, dto: AuditLog) -> BaseEntity:
        return cls(dto.user_id, dto.input_tokens,
            dto.llm_run_id, dto.ai_model_name, dto.output_tokens,
            dto.system_fingerprint)

    def to_dto(self) -> Any:
        return AuditLog(self.user_id, self.input_tokens, self.llm_run_id,
            self.model_name, self.output_tokens, self.system_fingerprint)
