"""This module contains the DTOs for the user entity."""
from typing import Optional
from pydantic import BaseModel

class UserRequestDto(BaseModel):
    """Represents the request data for the user."""
    email: str
    name: str
    image: str
    password: Optional[str] = None

class UserResponseDto(BaseModel):
    """Represents the response data for the user."""
    user_id: str
    email: str
    name: str
    image: str
    created_at: str
    updated_at: str
