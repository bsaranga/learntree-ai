#pylint: disable=line-too-long
"""Service for making Brave API requests."""
from urllib.parse import urlencode
from aiohttp import ClientSession
from config import get_api_settings

def get_brave_search_params(
    query: str,
    count: int = 5,
    safesearch: str = "strict",
    search_lang: str = "en",
    country: str = "us",
    spellcheck: str = "true",
    summary: str = "true",
    extra_snippets: str = "true",
    ) -> dict:
    """Get the search parameters for the Brave API."""
    return {
        "q": urlencode(query),
        "count": count,
        "safesearch": safesearch,
        "search_lang": search_lang,
        "country": country,
        "spellcheck": spellcheck,
        "summary": summary,
        "extra_snippets": extra_snippets
    }

async def search(params: dict):
    """Make a request to the Brave API."""
    async with ClientSession(headers={"Authorization": get_api_settings().brave_api_key}) as session:
        async with session.get(get_api_settings().brave_root, params=params) as response:
            return await response.json()
