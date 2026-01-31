import os
from dotenv import load_dotenv
from websearch import WebSearchService

load_dotenv()

api_key = os.getenv("BRAVE_API_KEY", "no_api_key_found")

search_service = WebSearchService(api_key=api_key)