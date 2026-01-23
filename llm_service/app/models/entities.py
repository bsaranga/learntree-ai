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


class KnowledgeGraphMetadata(BaseModel):
    """Metadata stored in the KnowledgeGraphs.Metadata JSONB column."""
    user_prompt: str = Field(alias="user_prompt")
    field_tags: list[str] = Field(default_factory=list, alias="field_tags")

    class Config:
        populate_by_name = True


class KnowledgeGraph(BaseModel):
    """Represents a KnowledgeGraphs database record."""
    Id: str
    Name: str
    Metadata: KnowledgeGraphMetadata
    UserId: str
    CreatedAt: datetime
    UpdatedAt: datetime

    @classmethod
    def from_db_row(cls, row: dict[str, Any]) -> "KnowledgeGraph":
        """Create a KnowledgeGraph from a database row dictionary."""
        metadata = row.get("Metadata") or {}
        return cls(
            Id=row["Id"],
            Name=row["Name"],
            Metadata=KnowledgeGraphMetadata(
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
