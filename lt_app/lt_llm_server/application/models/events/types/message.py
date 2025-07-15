from datetime import datetime
from enum import Enum
from pydantic import BaseModel
from typing import Any
from application.models.events.types.event_types import EventType

class MessageType(str, Enum):
    """
    Type of message
    """
    event = 'event'
    command = 'command'
    status = 'status'

class Message(BaseModel):
    id: EventType
    type: MessageType
    payload: Any
    timestamp: datetime