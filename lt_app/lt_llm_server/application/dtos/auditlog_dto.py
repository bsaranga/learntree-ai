import uuid
from datetime import datetime
from common.BaseDTO import BaseDTO
from core.entities.AuditLog import AuditLog

class AuditLogDto(BaseDTO):
    def __init__(self, id: str, user_id: str, input_tokens: int, 
        llm_run_id:str, model_name: str, output_tokens: int,
        system_fingerprint: str, created_at: datetime = None):
        
        self.id = id
        self.user_id = user_id
        self.input_tokens = input_tokens
        self.llm_run_id = llm_run_id
        self.model_name = model_name
        self.output_tokens = output_tokens
        self.system_fingerprint = system_fingerprint
        self.created_at = created_at or datetime.now()
    
    @classmethod
    def from_entity(cls, audit_log: AuditLog):
        return cls(uuid.uuid4(), audit_log.user_id, audit_log.input_tokens,
            audit_log.llm_run_id, audit_log.model_name, audit_log.output_tokens,
            audit_log.system_fingerprint)
    
    def to_entity(self):
        return AuditLog(self.user_id, self.input_tokens, self.llm_run_id,
            self.model_name, self.output_tokens, self.system_fingerprint)