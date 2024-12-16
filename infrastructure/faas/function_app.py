#pylint: disable=line-too-long
"""Azure Function that returns a message with the hostname and IP address of the server."""
import json
import time
import logging
from boilerpy3 import extractors
from pyvirtualdisplay import Display
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
import azure.functions as func

app = func.FunctionApp()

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
        page_content = driver.page_source
        default_extractor = extractors.ArticleExtractor()
        content = default_extractor.get_content(page_content)
        driver.quit()
        return content

@app.route(route="HttpExample", auth_level=func.AuthLevel.ANONYMOUS)
def http_example(req: func.HttpRequest) -> func.HttpResponse:
    """Simple Azure Function that returns a message with the hostname and IP address of the server.

    Args:
        req (func.HttpRequest): Ther HTTP request object.

    Returns:
        func.HttpResponse: The HTTP response object.
    """
    logging.info('Python HTTP trigger function processed a request.')

    try:
        req_body = req.get_json()
        url = req_body.get('url')

        start = time.time()
        content = scrape_gui(url)
        end = time.time()

        response = {
            "content": content,
            "time": end - start
        }

        return func.HttpResponse(json.dumps(response), status_code=200, headers={"Content-Type": "application/json"})
    except ValueError:
        return func.HttpResponse(
            "An internal server error occurred.",
            status_code=500
        )
