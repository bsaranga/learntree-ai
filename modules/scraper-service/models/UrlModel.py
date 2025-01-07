#pylint: disable=missing-module-docstring
#pylint: disable=invalid-name
from pydantic import BaseModel

class UrlModel(BaseModel):
    """Model representing the URL and associated parameters for the request."""
    url: str
    wait_after_load: int = 0
    timeout: int = 15000
    headers: dict = None
