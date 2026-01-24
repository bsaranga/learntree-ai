"""
Pydantic models representing database entities.

These models are used for type-safe data access without SQLAlchemy.
The database schema is managed by EF Core in the .NET backend.
"""
from datetime import datetime
from decimal import Decimal
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ConceptGraphMetadata(BaseModel):
    """Metadata stored in the ConceptGraphs.Metadata JSONB column."""
    user_prompt: str = Field(alias="user_prompt")
    field_tags: list[str] = Field(default_factory=list, alias="field_tags")

    class Config:
        populate_by_name = True


class ConceptGraph(BaseModel):
    """Represents a ConceptGraphs database record."""
    Id: str
    Name: str
    Metadata: ConceptGraphMetadata
    UserId: str
    CreatedAt: datetime
    UpdatedAt: datetime

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "ConceptGraph":
        """Create a ConceptGraph from a database row dictionary."""
        metadata = row.get("Metadata") or {}
        return cls(
            Id=row["Id"],
            Name=row["Name"],
            Metadata=ConceptGraphMetadata(
                user_prompt=metadata.get("user_prompt", ""),
                field_tags=metadata.get("field_tags", []),
            ),
            UserId=row["UserId"],
            CreatedAt=row["CreatedAt"],
            UpdatedAt=row["UpdatedAt"],
        )


class ModelPricing(BaseModel):
    """Represents a ModelPricings database record."""
    ModelName: str
    ModelProvider: str
    InputPricePerMillionTokens: Decimal
    OutputPricePerMillionTokens: Decimal
    Enabled: bool
    CreatedAt: datetime
    UpdatedAt: datetime
    InputBatchPricePerMillionTokens: Optional[Decimal] = None
    OutputBatchPricePerMillionTokens: Optional[Decimal] = None

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "ModelPricing":
        """Create a ModelPricing from a database row dictionary."""
        return cls(
            ModelName=row["ModelName"],
            ModelProvider=row["ModelProvider"],
            InputPricePerMillionTokens=row["InputPricePerMillionTokens"],
            OutputPricePerMillionTokens=row["OutputPricePerMillionTokens"],
            Enabled=row["Enabled"],
            CreatedAt=row["CreatedAt"],
            UpdatedAt=row["UpdatedAt"],
            InputBatchPricePerMillionTokens=row.get("InputBatchPricePerMillionTokens"),
            OutputBatchPricePerMillionTokens=row.get("OutputBatchPricePerMillionTokens"),
        )


class LLMAuditLog(BaseModel):
    """Represents an LLMAuditLogs database record."""
    Id: UUID
    UserId: str
    Endpoint: str
    HttpMethod: str
    InputTokens: int
    OutputTokens: int
    Cost: Decimal
    Model: Optional[str] = None
    IpAddress: Optional[str] = None
    UserAgent: Optional[str] = None
    CorrelationId: Optional[str] = None

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "LLMAuditLog":
        """Create an LLMAuditLog from a database row dictionary."""
        return cls(
            Id=row["Id"],
            UserId=row["UserId"],
            Endpoint=row["Endpoint"],
            HttpMethod=row["HttpMethod"],
            InputTokens=row["InputTokens"],
            OutputTokens=row["OutputTokens"],
            Cost=row["Cost"],
            Model=row.get("Model"),
            IpAddress=row.get("IpAddress"),
            UserAgent=row.get("UserAgent"),
            CorrelationId=row.get("CorrelationId"),
        )


class Conversation(BaseModel):
    """
    Represents a Conversations database record.

    A conversation thread, either at root level (entire CG) or node level (single concept).
    - Root conversations: CgNodeId is None, Type is "root"
    - Node conversations: CgNodeId points to a specific node, Type is "node"
    """
    Id: str
    ConceptGraphId: str
    CgNodeId: Optional[str] = None
    Type: str = "root"  # "root" | "node"
    Title: Optional[str] = None
    Summary: Optional[str] = None
    MessageCount: int = 0
    LastMessageAt: Optional[datetime] = None
    CreatedAt: datetime
    UpdatedAt: datetime

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "Conversation":
        """Create a Conversation from a database row dictionary."""
        return cls(
            Id=row["Id"],
            ConceptGraphId=row["ConceptGraphId"],
            CgNodeId=row.get("CgNodeId"),
            Type=row.get("Type", "root"),
            Title=row.get("Title"),
            Summary=row.get("Summary"),
            MessageCount=row.get("MessageCount", 0),
            LastMessageAt=row.get("LastMessageAt"),
            CreatedAt=row["CreatedAt"],
            UpdatedAt=row["UpdatedAt"],
        )


class ConversationMessage(BaseModel):
    """
    Represents a ConversationMessages database record.

    A single message in a conversation (user, assistant, or system).
    """
    Id: str
    ConversationId: str
    Role: str  # "user" | "assistant" | "system"
    Content: str
    SequenceNumber: int
    TokenCount: int = 0
    CitedNodeIds: Optional[list[str]] = None  # JSON array of CG node IDs
    Confidence: Optional[str] = None  # "high" | "medium" | "low"
    Feedback: Optional[str] = None  # "positive" | "negative"
    Metadata: Optional[dict[str, Any]] = None  # JSON object
    CreatedAt: datetime
    UpdatedAt: datetime

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "ConversationMessage":
        """Create a ConversationMessage from a database row dictionary."""
        # Handle JSONB fields - they may come as strings or dicts
        cited_node_ids = row.get("CitedNodeIds")
        if isinstance(cited_node_ids, str):
            import json
            cited_node_ids = json.loads(cited_node_ids) if cited_node_ids else None

        metadata = row.get("Metadata")
        if isinstance(metadata, str):
            import json
            metadata = json.loads(metadata) if metadata else None

        return cls(
            Id=row["Id"],
            ConversationId=row["ConversationId"],
            Role=row["Role"],
            Content=row["Content"],
            SequenceNumber=row["SequenceNumber"],
            TokenCount=row.get("TokenCount", 0),
            CitedNodeIds=cited_node_ids,
            Confidence=row.get("Confidence"),
            Feedback=row.get("Feedback"),
            Metadata=metadata,
            CreatedAt=row["CreatedAt"],
            UpdatedAt=row["UpdatedAt"],
        )


class MessageEmbeddingChunk(BaseModel):
    """
    Represents a MessageEmbeddingChunks database record.

    Embedding chunk for conversation messages. Messages are chunked as Q+A pairs
    for better retrieval coherence.
    """
    Id: str
    ConversationId: str
    CgNodeId: Optional[str] = None  # Denormalized for efficient filtering
    ConceptGraphId: str
    MessageIds: list[str]  # JSON array of message IDs (typically Q+A pair)
    Content: str  # Formatted Q+A text
    ChunkIndex: int
    ChunkTimestamp: datetime
    Embedding: list[float]  # pgvector (1536 dimensions)
    CreatedAt: datetime

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "MessageEmbeddingChunk":
        """Create a MessageEmbeddingChunk from a database row dictionary."""
        # Handle JSONB field for MessageIds
        message_ids = row.get("MessageIds", [])
        if isinstance(message_ids, str):
            import json
            message_ids = json.loads(message_ids) if message_ids else []

        # Handle pgvector embedding - may come as list, numpy array, or pgvector type
        embedding = row.get("Embedding", row.get("embedding", []))
        if hasattr(embedding, "tolist"):
            embedding = embedding.tolist()
        elif not isinstance(embedding, list):
            embedding = list(embedding) if embedding else []

        return cls(
            Id=row["Id"],
            ConversationId=row["ConversationId"],
            CgNodeId=row.get("CgNodeId"),
            ConceptGraphId=row["ConceptGraphId"],
            MessageIds=message_ids,
            Content=row["Content"],
            ChunkIndex=row["ChunkIndex"],
            ChunkTimestamp=row["ChunkTimestamp"],
            Embedding=embedding,
            CreatedAt=row["CreatedAt"],
        )
