#pylint: disable=missing-module-docstring
#pylint: disable=invalid-name
from pydantic import BaseModel

class SearchQuery(BaseModel):
    """Model representing the search query."""
    query: str
