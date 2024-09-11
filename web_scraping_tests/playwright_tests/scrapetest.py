from playwright.sync_api import sync_playwright
from strip_tags import strip_tags
import tiktoken

encoding = tiktoken.get_encoding('cl100k_base')

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto("https://en.wikipedia.org/wiki/Graph_theory")
    stripped = strip_tags(page.content(), minify=True)
    print(stripped)
    print(f"Tokens: {len(encoding.encode(stripped))}")
    browser.close()