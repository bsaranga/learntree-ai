# pylint: disable=missing-module-docstring
# pylint: disable=invalid-name
from pydantic import BaseModel

class Meta(BaseModel):
    """Scraping metadata"""
    id: str
    url: str

    def __getitem__(self, key: str):
        """Allow subscript notation for attributes"""
        if hasattr(self, key):
            return getattr(self, key)
        raise KeyError(f"Key '{key}' not found in Meta object.")
