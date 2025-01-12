# pylint: disable=global-statement
"""The server module for the FastAPI application."""
import ctypes
from urllib.parse import urlparse
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from utils.http_helper import get_error
from models.UrlModel import UrlModel
from brightdata import webunlocker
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

    #page_error = get_error(422)

    raw_html = await webunlocker(body.url, get_settings().zone, "raw", "GET")

    parsed_url = urlparse(body.url)
    host_url = f"{parsed_url.scheme}://{parsed_url.netloc}"

    lib = ctypes.cdll.LoadLibrary('./html2markdown/index.so')

    convert = lib.convert
    convert.argtypes = [ctypes.c_char_p, ctypes.c_char_p]
    convert.restype = ctypes.c_char_p
    out = convert(
        raw_html.encode('utf-8'),
        host_url.encode('utf-8')
    )

    out_bytes = ctypes.string_at(out)
    out_str = out_bytes.decode('utf-8')

    json_compatible_item_data = {
        "markdown": out_str,
    }

    return JSONResponse(content=json_compatible_item_data)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=3001)
