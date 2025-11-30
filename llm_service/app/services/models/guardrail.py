"""Schemas for input guard-rail validation"""
from pydantic import BaseModel
from enum import Enum
from typing import Optional


class ValidationStatus(str, Enum):
    """Status of prompt validation"""
    VALID = "valid"
    INVALID = "invalid"


class GuardrailRequest(BaseModel):
    """Request schema for prompt validation"""
    prompt: str


class GuardrailResponse(BaseModel):
    """Response schema for prompt validation"""
    status: ValidationStatus
    message: str
    violation_type: Optional[str] = None
