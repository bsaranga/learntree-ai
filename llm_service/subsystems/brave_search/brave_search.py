"""Brave Search API wrapper using httpx."""

import time
import httpx
import asyncio
from typing import Any, overload
from dataclasses import dataclass, field
from .models import BraveSearchResponse, Query, WebSearchRequest

@dataclass
class RateLimitConfig:
    """Rate limit configuration for different subscription tiers."""

    requests_per_second: int = 1


@dataclass
class RateLimitState:
    """Tracks current rate limit state from API response headers."""

    remaining_second: int | None = None
    remaining_month: int | None = None
    reset_second: float | None = None
    reset_month: float | None = None

    @classmethod
    def from_headers(cls, headers: httpx.Headers) -> "RateLimitState":
        """Parse rate limit state from response headers."""
        state = cls()

        remaining = headers.get("X-RateLimit-Remaining")
        reset = headers.get("X-RateLimit-Reset")

        if remaining:
            parts = [p.strip() for p in remaining.split(",")]
            if len(parts) >= 1:
                state.remaining_second = int(parts[0])
            if len(parts) >= 2:
                state.remaining_month = int(parts[1])

        if reset:
            parts = [p.strip() for p in reset.split(",")]
            if len(parts) >= 1:
                state.reset_second = float(parts[0])
            if len(parts) >= 2:
                state.reset_month = float(parts[1])

        return state


@dataclass
class BraveSearchClient:
    """Async client for the Brave Search API."""

    api_key: str
    rate_limit_config: RateLimitConfig = field(default_factory=RateLimitConfig)
    base_url: str = "https://api.search.brave.com/res/v1"
    max_retries: int = 3
    retry_base_delay: float = 1.0

    _client: httpx.AsyncClient = field(init=False, repr=False)
    _last_request_time: float = field(init=False, default=0.0, repr=False)
    _rate_limit_state: RateLimitState = field(init=False, repr=False)

    def __post_init__(self) -> None:
        self._client = httpx.AsyncClient(
            base_url=self.base_url,
            headers={
                "X-Subscription-Token": self.api_key,
                "Accept": "application/json",
                "Accept-Encoding": "gzip",
            },
        )
        self._rate_limit_state = RateLimitState()

    async def _wait_for_rate_limit(self) -> None:
        """Enforce rate limiting by waiting if necessary."""
        min_interval = 1.0 / self.rate_limit_config.requests_per_second
        elapsed = time.monotonic() - self._last_request_time

        if elapsed < min_interval:
            await asyncio.sleep(min_interval - elapsed)

    def _update_rate_limit_state(self, response: httpx.Response) -> None:
        """Update rate limit state from response headers."""
        self._rate_limit_state = RateLimitState.from_headers(response.headers)
        self._last_request_time = time.monotonic()

    @overload
    async def web_search(self, query: str, **kwargs: Any) -> BraveSearchResponse: ...

    @overload
    async def web_search(self, query: WebSearchRequest) -> BraveSearchResponse: ...

    async def web_search(
        self, query: str | WebSearchRequest, **kwargs: Any
    ) -> BraveSearchResponse:
        """
        Perform a web search.

        Args:
            query: The search query string OR a WebSearchRequest object.
            **kwargs: Additional query parameters (only used if query is a string).
                Common parameters:
                - count: Number of results (default 20, max 20)
                - offset: Pagination offset (0-9)
                - safesearch: "off", "moderate", or "strict"
                - freshness: "pd" (past day), "pw" (past week), "pm" (past month), "py" (past year)
                - text_decorations: Include HTML decorations in text (default True)
                - spellcheck: Enable spellcheck (default True)
                - country: 2-char country code (default "US")
                - search_lang: Language code (default "en")
                - result_filter: Comma-separated list of result types

        Returns:
            BraveSearchResponse: Typed response from the API.

        Raises:
            httpx.HTTPStatusError: If the request fails after retries.
            pydantic.ValidationError: If the response doesn't match the schema.

        Example:
            # Simple query
            response = await client.web_search("python tutorial", count=10)

            # Using typed request
            request = WebSearchRequest(
                q="python tutorial",
                count=10,
                safesearch=SafeSearch.MODERATE,
                freshness=Freshness.PAST_MONTH,
            )
            response = await client.web_search(request)
        """
        if isinstance(query, WebSearchRequest):
            params = query.to_params()
            query_str = query.q
        else:
            params = {"q": query, **kwargs}
            query_str = query

        for attempt in range(self.max_retries):
            await self._wait_for_rate_limit()

            response = await self._client.get("/web/search", params=params)
            self._update_rate_limit_state(response)

            if response.status_code == 429:
                if attempt < self.max_retries - 1:
                    delay = self.retry_base_delay * (2**attempt)
                    if self._rate_limit_state.reset_second:
                        delay = max(delay, self._rate_limit_state.reset_second)
                    await asyncio.sleep(delay)
                    continue

            response.raise_for_status()
            return BraveSearchResponse.model_validate(response.json())

        response.raise_for_status()
        return BraveSearchResponse(query=Query(original=query_str))

    @property
    def rate_limit_state(self) -> RateLimitState:
        """Get the current rate limit state."""
        return self._rate_limit_state

    async def close(self) -> None:
        """Close the HTTP client."""
        await self._client.aclose()

    async def __aenter__(self) -> "BraveSearchClient":
        return self

    async def __aexit__(self, *args: Any) -> None:
        await self.close()
