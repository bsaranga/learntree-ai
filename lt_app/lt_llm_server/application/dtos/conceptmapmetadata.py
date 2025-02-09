"""
This module contains the DTOs for the concept map metadata.
"""
from typing import List
from pydantic import BaseModel

class PromptDTO(BaseModel):
    """
    Represents the prompt data.
    """
    prompt: str
    initial_num_concepts: int = 10
    documents: List[str] | None = None
    webPages: List[str] | None = None

class ConceptMapMetadataRequestDTO(BaseModel):
    """
    Represents the request data for the concept map metadata.
    """
    seedTopics: List[str]
    prompt: str
    documents: List[str] | None = None
    webPages: List[str] | None = None

class ConceptMapMetadataResponseDTO(BaseModel):
    """
    Represents the response data for the concept map metadata.
    """
    id: str
    name: str
    field: str
    seedTopics: List[str]
    prompt: str
    description: str
    created_at: str
