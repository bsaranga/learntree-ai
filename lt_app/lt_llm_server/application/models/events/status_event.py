from pydantic import BaseModel

class StatusEventPayload(BaseModel):
    """
    Represents the payload for a status event.
    """
    status: str
    message: str