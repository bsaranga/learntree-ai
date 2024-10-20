"""Defines the headers for the API requests and responses."""
from pydantic import BaseModel

class CommonHeaders(BaseModel):
    """Common headers for the API requests and responses."""
    GenAIModel: str
