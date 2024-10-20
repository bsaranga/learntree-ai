"""
Audit log entity
"""
from datetime import datetime
from common.baseentity import BaseEntity

class AuditLog(BaseEntity):
    """
    Audit log entity
    """
    def __init__(
            self,
            input_tokens: int,
            llm_run_id:str,
            model_name: str,
            output_tokens: int,
            system_fingerprint: str,
            auditlog_id: str=None,
            created_at: datetime=None,
            updated_at: datetime=None
        ):
        super().__init__(entity_id=auditlog_id, created_at=created_at, updated_at=updated_at)

        self.input_tokens = input_tokens
        self.llm_run_id = llm_run_id
        self.model_name = model_name
        self.output_tokens = output_tokens
        self.system_fingerprint = system_fingerprint
