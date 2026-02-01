"""
Web search service for extracting AI-friendly snippets from search results.
Utilizes the Brave Search API subsystem.
"""

from dataclasses import dataclass, field

from app.core.config import settings
from subsystems.brave_search.brave_search import BraveSearchClient


@dataclass
class Snippet:
    """A snippet extracted from web search results."""

    title: str
    url: str
    description: str
    source: str | None = None
    favicon: str | None = None
    age: str | None = None
    extra_snippets: list[str] = field(default_factory=list)


@dataclass
class Citation:
    """A citation for display in UI."""

    index: int
    title: str
    url: str
    source: str | None
    favicon: str | None


@dataclass
class SearchResult:
    """Result from extract_ai_snippets containing snippets with helper methods."""

    snippets: list[Snippet]
    query: str

    def get_llm_context(self) -> str:
        """
        Collect all text content into a format suitable for LLM context.

        Returns:
            A formatted string containing all snippets with source attribution,
            suitable for grounding LLM responses.
        """
        context_parts: list[str] = []

        for i, snippet in enumerate(self.snippets, start=1):
            parts = [f"[{i}] {snippet.title}"]
            parts.append(f"Source: {snippet.url}")

            if snippet.description:
                parts.append(snippet.description)

            for extra in snippet.extra_snippets:
                parts.append(extra)

            context_parts.append("\n".join(parts))

        return "\n\n".join(context_parts)

    def get_citations(self) -> list[Citation]:
        """
        Collect all citations into a display-friendly format for UI.

        Returns:
            List of Citation objects with index, title, url, source, and favicon.
        """
        return [
            Citation(
                index=i,
                title=snippet.title,
                url=snippet.url,
                source=snippet.source,
                favicon=snippet.favicon,
            )
            for i, snippet in enumerate(self.snippets, start=1)
        ]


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
        self._api_key = api_key or settings.BRAVE_API_KEY
        if not self._api_key:
            raise ValueError("Brave Search API key is required")

    def _get_client(self) -> BraveSearchClient:
        """Create a new BraveSearchClient instance."""
        return BraveSearchClient(api_key=self._api_key)

    async def extract_ai_snippets(self, query: str, count: int = 10) -> SearchResult:
        """
        Extract AI-friendly snippets from web search results.

        Performs a web search and extracts relevant snippets that can be used
        for AI/LLM context augmentation (e.g., RAG).

        Args:
            query: The search query string.
            count: Number of results to fetch (default 10, max 20).

        Returns:
            SearchResult object with snippets and helper methods for LLM context
            and UI citations.
        """
        snippets: list[Snippet] = []

        async with self._get_client() as client:
            response = await client.web_search(query, count=min(count, 20), extra_snippets=True)

            if response.web and response.web.results:
                for result in response.web.results:
                    snippet = Snippet(
                        title=result.title,
                        url=result.url,
                        description=result.description,
                        source=result.profile.name if result.profile else None,
                        favicon=result.meta_url.favicon if result.meta_url else None,
                        age=result.age,
                        extra_snippets=result.extra_snippets,
                    )
                    snippets.append(snippet)

        return SearchResult(snippets=snippets, query=query)
