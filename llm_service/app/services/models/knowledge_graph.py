"""Schemas for knowledge graph creation"""
from typing import List, Optional
from pydantic import BaseModel


class KnowledgeGraphRequest(BaseModel):
    """Request schema for creating a knowledge graph"""
    knowledge_graph_id: str
    user_prompt: str


class KnowledgeGraphResponse(BaseModel):
    """Response schema for knowledge graph creation"""
    id: str
    name: str
    user_prompt: str
    field_tags: List[str]


class KnowledgeGraphErrorResponse(BaseModel):
    """Error response schema for knowledge graph creation"""
    error: str
    detail: Optional[str] = None
