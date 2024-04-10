import os
import requests
from langchain_core.retrievers import BaseRetriever
from langchain_core.callbacks import CallbackManagerForRetrieverRun
from langchain_core.documents import Document
from typing import List
from dotenv import load_dotenv

load_dotenv()

def get_data(params=None):
    url = "https://api.search.brave.com/res/v1/web/search"  # Replace with your desired URL
    api_key = os.environ.get("BRAVE_API_KEY")  # Retrieve API key from environment variable
    headers = { "X-Subscription-Token": api_key }

    try:
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()  # Raise an exception if the request was unsuccessful

        data = response.json()
        docs = []
        # Process the data here
        for item in data["web"]["results"]:
            if "extra_snippets" in item:
                snippet = " ".join(item["extra_snippets"])
            else:
                snippet = item["description"]
            
            docs.append(Document(page_content=snippet, metadata={"title": item["title"], "url": item["url"]}))

        return docs

    except requests.exceptions.RequestException as e:
        print("An error occurred:", e)

    except ValueError as e:
        print("Error parsing JSON response:", e)

class BraveRetreiver(BaseRetriever):
    def _get_relevant_documents(self, query: str, *, run_manager: CallbackManagerForRetrieverRun) -> List[Document]:
        return get_data({"q": query, "count": 20, "search_lang": "en", "country": "us"})