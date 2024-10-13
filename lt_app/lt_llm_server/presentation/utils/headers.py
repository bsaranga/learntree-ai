from pydantic import BaseModel

class CommonHeaders(BaseModel):
    GenAIModel: str