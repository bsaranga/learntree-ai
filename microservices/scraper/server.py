# pylint: disable=global-statement
# pylint: disable=line-too-long
"""The server module for the FastAPI application."""
import uuid
import requests
from fastapi import FastAPI
from fastapi.responses import JSONResponse, PlainTextResponse
from httpx import HTTPStatusError
from html2markdown import parse
from models.SearchQuery import SearchQuery
from models.Meta import Meta
from models.UrlModel import UrlModel
from utils.http_helper import get_error
from utils.transformers import extract_images_and_captions, filter_raw_html, extract_metadata
from brightdata import webunlocker
from config import get_settings

app = FastAPI()

@app.post("/scrape")
async def scrape(body: UrlModel):
    """Scrape the URL and return the HTML content."""
    try:
        scrape_id = str(uuid.uuid4())
        meta = Meta(id=scrape_id, url=body.url)

        raw_html = await webunlocker(body.url, get_settings().zone, "raw", "GET")

        if raw_html is None:
            return JSONResponse(content={"error": "Failed to fetch the URL."}, status_code=400)

        filtered_html = filter_raw_html(raw_html)

        markdown = await parse(filtered_html, body.url)

        if len(markdown) == 0:
            return JSONResponse(content={"error": "Failed to parse the HTML content."}, status_code=500)
        elif len(markdown) <= 250:
            return JSONResponse(content={"error": "Couldn't extract enough content."}, status_code=400)

        if body.type == "json":
            if body.include_images:
                return JSONResponse(content={
                    "markdown": markdown,
                    "images": extract_images_and_captions(filtered_html, body.url),
                    "metadata": extract_metadata(meta, filtered_html)
                })
            else :
                return JSONResponse(content={
                    "markdown": markdown,
                    "metadata": extract_metadata(meta, filtered_html)
                })
        elif body.type == "raw":
            return PlainTextResponse(content=markdown)
        else:
            return JSONResponse(content={"error": "Invalid type specified."}, status_code=400)

    except HTTPStatusError as http_err:
        return JSONResponse(content={"error": get_error(http_err.response.status_code)}, status_code=http_err.response.status_code)

@app.post("/search")
async def search(body: SearchQuery):
    """Search the web for the query and return the results."""
    try:
        username = get_settings().proxy_user
        password = get_settings().proxy_pass
        host = get_settings().proxy_host
        port = get_settings().proxy_port

        proxy_url = f"http://{username}:{password}@{host}:{port}"
        proxies = {
            "http": proxy_url,
            "https": proxy_url
        }
        url = f"https://www.bing.com/search?q={body.query}&&cc=us"
        response = requests.get(url, proxies=proxies, timeout=15, verify="bd_cert.crt")
        return PlainTextResponse(content=response.text)
    except HTTPStatusError as http_err:
        return JSONResponse(content={"error": get_error(http_err.response.status_code)}, status_code=http_err.response.status_code)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=3001)
