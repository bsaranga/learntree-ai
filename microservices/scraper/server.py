# pylint: disable=global-statement
"""The server module for the FastAPI application."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from playwright.async_api import Browser, async_playwright
from utils.http_helper import get_error
from models.UrlModel import UrlModel

browser: Browser

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Event handler for application startup to initialize the browser."""
    playwright = await async_playwright().start()
    global browser
    browser = await playwright.chromium.launch(headless=False)
    yield
    await playwright.stop()
    await browser.close()

app = FastAPI(lifespan=lifespan)

@app.post("/scrape")
async def scrape(body: UrlModel):
    """Scrape the URL and return the HTML content."""
    context = await browser.new_context()
    page = await context.new_page()

    if body.headers:
        await page.set_extra_http_headers(body.headers)

    response = await page.goto(
        body.url,
        wait_until="load",
        timeout=body.timeout,
    )
    page_status_code = response.status
    page_error = get_error(page_status_code)

    if body.wait_after_load > 0:
        await page.wait_for_timeout(body.wait_after_load)

    page_content = await page.content()

    await context.close()

    json_compatible_item_data = {
        "content": page_content,
        "pageStatusCode": page_status_code,
        "pageError": page_error
    }

    return JSONResponse(content=json_compatible_item_data)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=3001)
