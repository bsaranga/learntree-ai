# pylint: disable=global-statement
"""The server module for the FastAPI application."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from utils.http_helper import get_error
from models.UrlModel import UrlModel
from config import get_settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Event handler for application startup to initialize the browser."""
    print("starting up server...")
    yield
    print("shutting down server...")

app = FastAPI(lifespan=lifespan)

@app.post("/scrape")
async def scrape(body: UrlModel):
    """Scrape the URL and return the HTML content."""

    page_error = get_error(422)

    json_compatible_item_data = {
        "content": "",
        "pageStatusCode": "none",
        "pageError": page_error
    }

    print(get_settings().bd_webunlocker_root)
    print(get_settings().zone)
    print(get_settings().token)

    return JSONResponse(content=json_compatible_item_data)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=3001)
