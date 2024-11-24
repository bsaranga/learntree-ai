"""
This module contains the data transfer objects for the prevalidation.
"""

from pydantic import BaseModel

class IntentDTO(BaseModel):
    """
    Represents the intent data.
    """
    intent: str
