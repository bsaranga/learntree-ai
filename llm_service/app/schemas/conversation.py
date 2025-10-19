"""
Pydantic schemas (DTOs) for LLM operations

These are example schemas. Modify them based on your actual LLM requirements
and the tables you create via EF Core migrations.
"""
from pydantic import BaseModel, Field
from typing import Optional


class ChatRequest(BaseModel):
    """Schema for chat completion requests"""
    message: str = Field(..., min_length=1, max_length=10000, description="User message")
    user_id: str = Field(..., description="User ID from ASP.NET Identity (can be overridden by YARP header)")
    conversation_id: Optional[str] = Field(None, description="Optional conversation ID for context")
    temperature: Optional[float] = Field(0.7, ge=0.0, le=2.0, description="LLM temperature")
    max_tokens: Optional[int] = Field(1000, ge=1, le=4000, description="Maximum tokens to generate")


class ChatResponse(BaseModel):
    """Schema for chat completion responses"""
    message: str = Field(..., description="User's original message")
    response: str = Field(..., description="LLM generated response")
    user_id: str = Field(..., description="User ID who made the request")
    user_email: Optional[str] = Field(None, description="User email from YARP header")
