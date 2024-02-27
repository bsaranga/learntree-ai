import os
from dotenv import load_dotenv
from langchain_community.document_loaders import BraveSearchLoader

# Load .env file
load_dotenv()
apikey = os.getenv("BRAVE_API_KEY")

def web_search(query: str, num_results: int = 3):
    loader = BraveSearchLoader(query=query, api_key=apikey, search_kwargs={ "count": num_results, "offset": 0 })
    docs = loader.load()
    links = [doc.metadata['link'] for doc in docs]
    return links

print(web_search('atomic structure', 5))