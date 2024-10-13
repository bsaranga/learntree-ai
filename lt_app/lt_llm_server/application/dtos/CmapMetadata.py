from typing import List
from pydantic import BaseModel

class CmapMetadataRequestDTO(BaseModel):
    seedTopics: List[str]
    prompt: str
    documents: List[str] | None = None
    webPages: List[str] | None = None

class CmapMetadataResponseDTO(BaseModel):
    pass