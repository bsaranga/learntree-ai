#pylint: disable=line-too-long
"""This script demonstrates how to scrape a webpage using Selenium and Chrome WebDriver in headless mode"""

import time
from strip_tags import strip_tags
from bs4 import BeautifulSoup
from boilerpy3 import extractors
from density import normalize_text, split_text_by_tables, chunk_array
from pyvirtualdisplay import Display
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

def scrape_gui(url:str):
    """Scrape in headful mode"""
    options = Options()
    #options.add_argument("--headless=new")
    options.add_argument("start-maximized")
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    options.add_experimental_option('useAutomationExtension', False)

    with Display(backend='xvfb') as disp:
        driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

        driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        driver.execute_cdp_cmd('Network.setUserAgentOverride', {"userAgent": 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36'})
        driver.get(url)
        driver.get_screenshot_as_file("screenshot.png")
        page_content = driver.page_source

        """ normalized_text = normalize_text(
            strip_tags(
                page_content,
                minify=False,
                keep_tags=['img', 'figure', 'figcaption'], all_attrs=True)
        ) """

        default_extractor = extractors.ArticleExtractor()
        content = default_extractor.get_content(page_content)
        print(content)

    driver.quit()

start_time = time.time()
scrape_gui('https://hmaker.github.io/selenium-detector/')
end_time = time.time()
print(f"Time taken: {end_time - start_time} seconds")
