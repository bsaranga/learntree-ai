"""Schemas for knowledge graph creation"""
from typing import List, Optional
from pydantic import BaseModel


class ConceptGraphRequest(BaseModel):
    """Request schema for creating a concept graph"""
    concept_graph_id: str
    user_prompt: str


class ConceptGraphResponse(BaseModel):
    """Response schema for concept graph creation"""
    id: str
    name: str
    user_prompt: str
    field_tags: List[str]


class ConceptGraphErrorResponse(BaseModel):
    """Error response schema for concept graph creation"""
    error: str
    detail: Optional[str] = None
