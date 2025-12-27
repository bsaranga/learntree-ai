"""Schemas for concept map subgraph operations"""
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field
import uuid


class NodeData(BaseModel):
    """Schema for node data within GraphData"""
    id: str
    label: str
    data: Dict[str, Any] = Field(default_factory=dict)


class EdgeData(BaseModel):
    """Schema for edge data within GraphData"""
    id: str
    source: str
    target: str
    label: str = ""
    data: Dict[str, Any] = Field(default_factory=dict)


class GraphData(BaseModel):
    """Schema for the GraphData JSONB structure"""
    nodes: List[NodeData] = Field(default_factory=list)
    edges: List[EdgeData] = Field(default_factory=list)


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
    node: NodeData


class UpdateNodeRequest(BaseModel):
    """Request for updating a node in GraphData"""
    node_id: str
    label: Optional[str] = None
    data: Optional[Dict[str, Any]] = None


class AddEdgeRequest(BaseModel):
    """Request for adding an edge to GraphData"""
    edge: EdgeData


class UpdateEdgeRequest(BaseModel):
    """Request for updating an edge in GraphData"""
    edge_id: str
    label: Optional[str] = None
    source: Optional[str] = None
    target: Optional[str] = None
    data: Optional[Dict[str, Any]] = None
