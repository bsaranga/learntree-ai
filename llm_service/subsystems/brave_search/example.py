"""Example usage of the Brave Search API wrapper."""

import os
import asyncio
from dotenv import load_dotenv
from models import Freshness, SafeSearch, WebSearchRequest
from brave_search import BraveSearchClient, RateLimitConfig

load_dotenv()


async def main() -> None:
    # Configure rate limits based on your subscription tier
    # Free tier: 1 req/sec, 2000 req/month
    # Basic: 1 req/sec, 15000 req/month
    # Pro: higher limits (check your dashboard)
    rate_limits = RateLimitConfig(
        requests_per_second=50,
    )

    api_key = os.environ.get("BRAVE_API_KEY", "your-api-key-here")

    async with BraveSearchClient(api_key=api_key, rate_limit_config=rate_limits) as client:
        # Method 1: Simple query with kwargs
        response = await client.web_search("when did the second world war end", count=10)

        print(f"Query: {response.query.original}")
        print("-" * 50)

        if response.web:
            for i, result in enumerate(response.web.results[:5], 1):
                print(f"{i}. {result.title}")
                print(f"   {result.url}")
                print(f"   {result.description[:100]}...")
                print()

        # Check rate limit state after request
        state = client.rate_limit_state
        print(f"Remaining this second: {state.remaining_second}")
        print(f"Remaining this month: {state.remaining_month}")
        print()

        # Method 2: Using typed WebSearchRequest for full control
        request = WebSearchRequest(
            q="What caused the sinking of the Titanic?",
            count=5,
            safesearch=SafeSearch.MODERATE,
            freshness=Freshness.PAST_YEAR,
            extra_snippets=True,
        )

        response = await client.web_search(request)

        print(f"Query (typed): {response.query.original}")
        print("-" * 50)

        if response.web:
            for i, result in enumerate(response.web.results[:3], 1):
                print(f"{i}. {result.title}")
                if result.profile:
                    print(f"   Source: {result.profile.name}")
                if result.extra_snippets:
                    print(f"   Extra snippets: {len(result.extra_snippets)}")
                print()


if __name__ == "__main__":
    asyncio.run(main())
