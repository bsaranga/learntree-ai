"""Schemas for concept map subgraph operations"""
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field
import uuid


class NodeData(BaseModel):
    """Schema for data payload within a ConceptNode"""
    name: str
    incoming: int = 0
    outgoing: int = 0
    type: str = "root"
    timestamp: str


class ConceptNode(BaseModel):
    """Schema for a concept node in the graph"""
    id: str
    name: str
    data: NodeData


class EdgeData(BaseModel):
    """Schema for data payload within a ConceptEdge"""
    data: Dict[str, Any] = Field(default_factory=dict)


class ConceptEdge(BaseModel):
    """Schema for a concept edge in the graph"""
    id: str
    source: str
    target: str
    data: EdgeData = Field(default_factory=EdgeData)


class GraphData(BaseModel):
    """Schema for the GraphData JSONB structure"""
    nodes: List[ConceptNode] = Field(default_factory=list)
    edges: List[ConceptEdge] = Field(default_factory=list)


class CreateSubGraphRequest(BaseModel):
    """Request schema for creating a subgraph"""
    concept_map_id: str
    graph_data: Optional[GraphData] = None
    is_full: bool = False


class SubGraphResponse(BaseModel):
    """Response schema for subgraph operations"""
    id: uuid.UUID
    concept_map_id: str
    graph_data: Dict[str, Any]
    is_full: bool


class AddNodeRequest(BaseModel):
    """Request for adding a node to GraphData"""
    node: ConceptNode


class UpdateNodeRequest(BaseModel):
    """Request for updating a node in GraphData"""
    node_id: str
    name: Optional[str] = None
    data: Optional[NodeData] = None


class AddEdgeRequest(BaseModel):
    """Request for adding an edge to GraphData"""
    edge: ConceptEdge


class UpdateEdgeRequest(BaseModel):
    """Request for updating an edge in GraphData"""
    edge_id: str
    source: Optional[str] = None
    target: Optional[str] = None
    data: Optional[EdgeData] = None
