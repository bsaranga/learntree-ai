from pydantic import BaseModel

class AuditLogDTO(BaseModel):
    user_id: str
    input_tokens: int
    llm_run_id: str
    ai_model_name: str
    output_tokens: int
    system_fingerprint: str