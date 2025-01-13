#pylint: disable=missing-module-docstring
#pylint: disable=invalid-name
from pydantic import BaseModel

class UrlModel(BaseModel):
    """Model representing the URL and associated parameters for the request."""
    url: str
    type: str
    include_images: bool
