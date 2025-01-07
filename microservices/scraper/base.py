"""Base module for playwright scraping"""
import asyncio
import time
from playwright.async_api import Browser, async_playwright

async def scrape(url: str):
    """Playwright scraping function"""
    playwright = await async_playwright().start()
    browser: Browser = await playwright.chromium.launch(headless=False)
    context = await browser.new_context(
        screen={
            'width': 1920,
            'height': 1080
        }
    )
    page = await context.new_page()
    response = await page.goto(url, wait_until="load")
    page_status_code = response.status
    page_content = await page.content()
    print(page_status_code)
    print(page_content)
    await context.close()
    await browser.close()

if __name__ == "__main__":
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    loop.run_until_complete(scrape("https://en.wikipedia.org/wiki/World_War_II"))
