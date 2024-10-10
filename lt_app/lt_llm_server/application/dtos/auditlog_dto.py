import datetime
from common.BaseDTO import BaseDTO

class AuditLogDto(BaseDTO):
    def __init__(self, id: int, user_id: int, input_tokens: int, 
            model: str, output_tokens: int, system_fingerprint: str, created_at: datetime):
        self.id = id
        self.user_id = user_id
        self.input_tokens = input_tokens
        self.model = model
        self.output_tokens = output_tokens
        self.system_fingerprint = system_fingerprint
        self.created_at = created_at