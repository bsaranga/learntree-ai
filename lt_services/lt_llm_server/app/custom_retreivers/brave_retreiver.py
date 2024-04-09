import os
import requests
from langchain_core.documents import Document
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
            
            docs.append(Document(page_content=snippet, meta_data={"title": item["title"], "url": item["url"]}))

        return docs

    except requests.exceptions.RequestException as e:
        print("An error occurred:", e)

    except ValueError as e:
        print("Error parsing JSON response:", e)

_all_data = get_data({"q": "momentum in basic physics", "count": 20, "search_lang": "en", "country": "us"})

print(_all_data)