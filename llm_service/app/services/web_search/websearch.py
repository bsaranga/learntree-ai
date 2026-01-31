"""
Web search service for extracting AI-friendly snippets from search results.
Utilizes the Brave Search API subsystem.
"""

from dataclasses import dataclass

from app.core.config import settings
from subsystems.brave_search.brave_search import BraveSearchClient


@dataclass
class Snippet:
    """A snippet extracted from web search results."""

    title: str
    url: str
    description: str
    source: str | None = None
    age: str | None = None


class WebSearchService:
    """
    Service for performing web searches and extracting AI-friendly snippets.

    Uses Brave Search API to fetch results and extracts relevant information
    for use in AI/LLM contexts.
    """

    def __init__(self, api_key: str | None = None):
        """
        Initialize the web search service.

        Args:
            api_key: Brave Search API key. If not provided, uses settings.
        """
        self._api_key = api_key or settings.BRAVE_SEARCH_API_KEY
        if not self._api_key:
            raise ValueError("Brave Search API key is required")

    def _get_client(self) -> BraveSearchClient:
        """Create a new BraveSearchClient instance."""
        return BraveSearchClient(api_key=self._api_key)

    async def extract_ai_snippets(self, query: str, count: int = 10) -> list[Snippet]:
        """
        Extract AI-friendly snippets from web search results.

        Performs a web search and extracts relevant snippets that can be used
        for AI/LLM context augmentation (e.g., RAG).

        Args:
            query: The search query string.
            count: Number of results to fetch (default 10, max 20).

        Returns:
            List of Snippet objects containing extracted information.
        """
        snippets: list[Snippet] = []

        async with self._get_client() as client:
            response = await client.web_search(query, count=min(count, 20))

            if response.web and response.web.results:
                for result in response.web.results:
                    snippet = Snippet(
                        title=result.title,
                        url=result.url,
                        description=result.description,
                        source=result.profile.name if result.profile else None,
                        age=result.age,
                    )
                    snippets.append(snippet)

        return snippets
