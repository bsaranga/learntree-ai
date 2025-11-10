"""Contains common presentation utilities used throughout the application."""
import re
from pydantic import BaseModel

class CommonHeaders(BaseModel):
    """Common headers for the API requests and responses."""
    GenAIModel: str

def url_path_matcher(path: str, pattern: str) -> bool:
    """
    Matches a URL path with a regex pattern.

    Args:
    path (str): The URL path.
    pattern (str): The regex pattern to match.

    Returns:
    bool: True if the path matches the pattern, False otherwise.
    """
    return bool(re.fullmatch(pattern, path))
