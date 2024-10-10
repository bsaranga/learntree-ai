from common.Entity import Entity

class AuditLog(Entity):
    def __init__(self, user_id: str, input_tokens: int, llm_run_id: str, 
            model_name: str, output_tokens: int, system_fingerprint: str):
        self.user_id = user_id
        self.input_tokens = input_tokens
        self.llm_run_id = llm_run_id
        self.model_name = model_name
        self.output_tokens = output_tokens
        self.system_fingerprint = system_fingerprint

    def __str__(self):
        return f"AuditLog(meta_data_id={self.meta_data_id}, user_id={self.user_id}, input_tokens={self.input_tokens}, llm_run_id={self.llm_run_id}, model_name={self.model_name}, output_tokens={self.output_tokens}, system_fingerprint={self.system_fingerprint})"

    def __repr__(self):
        return str(self)