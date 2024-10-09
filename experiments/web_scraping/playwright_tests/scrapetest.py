import tiktoken
from strip_tags import strip_tags
from density import normalize_text
from playwright.sync_api import sync_playwright
from playwright_stealth import stealth_sync


encoding = tiktoken.get_encoding('cl100k_base')
custom_user_agent = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)

    page = browser.new_page(java_script_enabled=True)

    page.set_extra_http_headers({
        "User-Agent": custom_user_agent,
        'Accept-Language': 'en-US,en;q=0.9'
    })

    stealth_sync(page)

    page.goto("https://www.sciencedirect.com/topics/earth-and-planetary-sciences/sulphuric-acid")

    stripped = strip_tags(page.content(), minify=True)
    print(normalize_text(stripped))
    print(f"Tokens: {len(encoding.encode(stripped))}")
    browser.close()