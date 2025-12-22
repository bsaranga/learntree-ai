"""Schemas for concept map creation"""
from typing import List, Optional
from pydantic import BaseModel


class ConceptMapRequest(BaseModel):
    """Request schema for creating a concept map"""
    concept_map_id: str
    user_prompt: str


class ConceptMapResponse(BaseModel):
    """Response schema for concept map creation"""
    id: str
    name: str
    user_prompt: str
    field_tags: List[str]


class ConceptMapErrorResponse(BaseModel):
    """Error response schema for concept map creation"""
    error: str
    detail: Optional[str] = None
