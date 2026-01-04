"""Schemas for concept map subgraph operations"""
from enum import Enum
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field
import uuid


class SubGraphCommand(str, Enum):
    """Operation type for subgraph commands"""
    ADD = "add"
    UPDATE = "update"
    DELETE = "delete"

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

class ConceptEdge(BaseModel):
    """Schema for a concept edge in the graph"""
    id: str
    source: str
    target: str
    data: Dict[str, Any] = Field(default_factory=dict)

class SubGraphChunk(BaseModel):
    """Schema for a chunk of subgraph data"""
    node: ConceptNode
    edge: Optional[ConceptEdge] = None


class SubGraphChunkCommand(BaseModel):
    """Wrapper for SubGraphChunk with command type for client/database operations"""
    command: SubGraphCommand
    chunk: SubGraphChunk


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
    data: Optional[Dict[str, Any]] = None
