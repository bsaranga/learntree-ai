import os
from dotenv import load_dotenv
from langchain_community.document_loaders import BraveSearchLoader

# Load .env file
load_dotenv()
apikey = os.getenv("BRAVE_API_KEY")


loader = BraveSearchLoader(query="what is quantum mechanics", api_key=apikey, search_kwargs={ "count": 20, "offset": 0 })
docs = loader.load()

first_doc = docs[0]
print(first_doc.metadata)
print(len(first_doc.page_content))