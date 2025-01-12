# pylint: disable=global-statement
"""The server module for the FastAPI application."""
from fastapi import FastAPI
from fastapi.responses import JSONResponse, PlainTextResponse
from httpx import HTTPStatusError
from html2markdown import parse
from utils.http_helper import get_error
from utils.transformers import filter_raw_html
from models.UrlModel import UrlModel
from brightdata import webunlocker
from config import get_settings

app = FastAPI()

@app.post("/scrape")
async def scrape(body: UrlModel):
    """Scrape the URL and return the HTML content."""
    try:
        raw_html = await webunlocker(body.url, get_settings().zone, "raw", "GET")

        filtered_html = filter_raw_html(raw_html)

        markdown = await parse(filtered_html, body.url)

        if body.type == "json":
            return JSONResponse(content={"markdown": markdown})
        elif body.type == "raw":
            return PlainTextResponse(content=markdown)
        else:
            return JSONResponse(content={"error": "Invalid type specified."})

    except HTTPStatusError as http_err:
        return JSONResponse(content={"error": get_error(http_err.response.status_code)})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=3001)
