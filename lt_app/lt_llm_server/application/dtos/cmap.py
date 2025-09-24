from typing import Optional
from pydantic import BaseModel

# TODO: split these into separate classes
class PromptDTO(BaseModel):
    """
    Captures a prompt for generating a concept map
    """
    prompt: str

class CmapInitDTO(BaseModel):
    """
    Response from the cmap validation endpoint
    """
    valid: bool
    cmap_id: str
    reason: Optional[str] = None