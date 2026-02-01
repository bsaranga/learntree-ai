import os
import asyncio
from dotenv import load_dotenv
from websearch import WebSearchService

load_dotenv()

api_key = os.getenv("BRAVE_API_KEY", "no_api_key_found")

search_service = WebSearchService(api_key=api_key)

async def main() -> None:
    response = await search_service.extract_ai_snippets("When did the second world war end?", 10)
    print(response.get_llm_context())
    citations = response.get_citations()
    for citation in citations:
        print(f"{citation.index}. {citation.title} - {citation.url}")

if __name__ == "__main__":
    asyncio.run(main())