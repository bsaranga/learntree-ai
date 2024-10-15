from common.BaseEntity import BaseEntity

class AuditLog(BaseEntity):
    def __init__(self, input_tokens: int, 
        llm_run_id:str, model_name: str, output_tokens: int,
        system_fingerprint: str):
        super().__init__()
        self.input_tokens = input_tokens
        self.llm_run_id = llm_run_id
        self.model_name = model_name
        self.output_tokens = output_tokens
        self.system_fingerprint = system_fingerprint
