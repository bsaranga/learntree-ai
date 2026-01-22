"""Schemas for knowledge graph subgraph operations"""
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
    peek_description: Optional[str] = None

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
    node: Optional[ConceptNode] = None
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
    knowledge_graph_id: str
    graph_data: Optional[GraphData] = None
    is_full: bool = False

class SubGraphResponse(BaseModel):
    """Response schema for subgraph operations"""
    id: uuid.UUID
    knowledge_graph_id: str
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


class PeekEdgeRequest(BaseModel):
    """Request for peeking at an edge relationship"""
    source_concept: str
    target_concept: str


class NodeWithNeighbors(BaseModel):
    """Schema for a node in a path with its neighbors"""
    name: str
    neighbors: List[str]


class SubGraphCommands(BaseModel):
    """
    Container for batched subgraph commands grouped by operation type.
    Used to persist multiple operations in a single transaction.
    """
    nodes_to_add: List[ConceptNode] = Field(default_factory=list)
    nodes_to_update: List[ConceptNode] = Field(default_factory=list)
    node_ids_to_delete: List[str] = Field(default_factory=list)
    edges_to_add: List[ConceptEdge] = Field(default_factory=list)
    edges_to_update: List[ConceptEdge] = Field(default_factory=list)
    edge_ids_to_delete: List[str] = Field(default_factory=list)

    def add_command(self, command: "SubGraphChunkCommand") -> None:
        """
        Add a SubGraphChunkCommand to the appropriate list based on its command type.

        Args:
            command: The SubGraphChunkCommand to add
        """
        chunk = command.chunk
        if command.command == SubGraphCommand.ADD:
            if chunk.node:
                self.nodes_to_add.append(chunk.node)
            if chunk.edge:
                self.edges_to_add.append(chunk.edge)
        elif command.command == SubGraphCommand.UPDATE:
            if chunk.node:
                self.nodes_to_update.append(chunk.node)
            if chunk.edge:
                self.edges_to_update.append(chunk.edge)
        elif command.command == SubGraphCommand.DELETE:
            if chunk.node:
                self.node_ids_to_delete.append(chunk.node.id)
            if chunk.edge:
                self.edge_ids_to_delete.append(chunk.edge.id)

    def clear(self) -> None:
        """Clear all stored commands."""
        self.nodes_to_add.clear()
        self.nodes_to_update.clear()
        self.node_ids_to_delete.clear()
        self.edges_to_add.clear()
        self.edges_to_update.clear()
        self.edge_ids_to_delete.clear()
        
    def is_empty(self) -> bool:
        """Check if there are no commands to process."""
        return (
            not self.nodes_to_add
            and not self.nodes_to_update
            and not self.node_ids_to_delete
            and not self.edges_to_add
            and not self.edges_to_update
            and not self.edge_ids_to_delete
        )
