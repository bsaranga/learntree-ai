"""Schemas for input guard-rail validation"""
from pydantic import BaseModel
from typing import Optional


class GuardrailRequest(BaseModel):
    """Request schema for prompt validation"""
    prompt: str


class GuardrailResponse(BaseModel):
    """Response schema for prompt validation"""
    status: bool
    message: Optional[str] = None
    violation_type: Optional[str] = None
