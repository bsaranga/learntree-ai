#pylint: disable=line-too-long
"""Service for making Brave API requests."""
from urllib.parse import quote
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
        "q": quote(query),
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
    async with ClientSession(headers={"X-Subscription-Token": get_api_settings().brave_api_key}) as session:
        async with session.get(get_api_settings().brave_root, params=params) as response:
            return await response.json()

async def get_web_grounding_context(query):
    """Get the web grounding context for a given query."""
    params = get_brave_search_params(query, 10)
    results = await search(params)

    citation_map = {}
    contexts = []
    infobox = []
    
    if 'infobox' in results:
        for i, result in enumerate(results['infobox']['results'], start=1):
            infobox.append(result)

    for i, result in enumerate(results['web']['results'], start=1):

        citation_map[i] = {
            'source': result['profile']['name'],
            'url': result['profile']['url'],
            'favicon': result['profile']['img'],
        }

        if 'extra_snippets' in result:
            contexts.append({
                'content': ' '.join(result['extra_snippets']),
                'citation_id': i
            })

    return (contexts, citation_map, infobox)
