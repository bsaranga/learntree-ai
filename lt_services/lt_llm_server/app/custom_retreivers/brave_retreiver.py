import os
import requests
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
        # Process the data here

        return data

    except requests.exceptions.RequestException as e:
        print("An error occurred:", e)

    except ValueError as e:
        print("Error parsing JSON response:", e)

_all_data = get_data({"q": "imposter syndrome", "count": 10, "search_lang": "en", "country": "us"})

print(_all_data["web"])