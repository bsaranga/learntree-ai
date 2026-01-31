"""
Concept Graph DTOs for API request and response models.
"""
from pydantic import BaseModel
from typing import List, Optional
from app.services.schemas.subgraph import ConceptNode, ConceptEdge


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

class GraphDataResponse(BaseModel):
    """Full graph data response."""
    concept_graph_id: str
    nodes: List[ConceptNode]
    edges: List[ConceptEdge]

class PeekEdgeRequest(BaseModel):
    """Request for peeking at an edge relationship"""
    source_concept: str
    target_concept: str