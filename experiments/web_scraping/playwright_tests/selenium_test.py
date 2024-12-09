import tiktoken
from strip_tags import strip_tags
from density import normalize_text, split_text_by_tables, chunk_array
from pyvirtualdisplay import Display
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
import time

def scrape_no_gui(url:str):
    options = Options()
    #options.add_argument("--headless=new")
    options.add_argument("start-maximized")
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    options.add_experimental_option('useAutomationExtension', False)

    with Display(backend='xvfb') as disp:
        # Set up the Chrome WebDriver (automatically downloads the correct version of ChromeDriver)
        driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

        driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        driver.execute_cdp_cmd('Network.setUserAgentOverride', {"userAgent": 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36'})

        # Open the webpage
        driver.get(url)

        # Scrape the entire page content (HTML)
        page_content = driver.page_source

        normalized_text = normalize_text(
            strip_tags(
                page_content,
                minify=False,
                keep_tags=['table', 'caption', 'tbody' 'tr', 'th', 'td', 'img', 'figure', 'figcaption'], all_attrs=True))
        
        print(normalized_text)
    driver.quit()

def scrape_gui(url:str):
    encoding = tiktoken.get_encoding('cl100k_base')
    options = Options()
    #options.add_argument("--headless=new")
    options.add_argument("start-maximized")
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    options.add_experimental_option('useAutomationExtension', False)

    # Set up the Chrome WebDriver (automatically downloads the correct version of ChromeDriver)
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

    driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
    driver.execute_cdp_cmd('Network.setUserAgentOverride', {"userAgent": 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36'})

    # Open the webpage
    driver.get(url)

    # Scrape the entire page content (HTML)
    time.sleep(4)
    page_content = driver.page_source

    final_chunks = []
    for chunk in chunk_array(
        split_text_by_tables(
            normalize_text(
                strip_tags(
                    page_content,
                    minify=True,
                    keep_tags=['table', 'caption', 'tbody' 'tr', 'th', 'td', 'image'], all_attrs=True)
            )
        ), 1000, ['table', 'img']):
        print(chunk)
        #print(f"\nTokens: {len(encoding.encode(chunk))}\n")
    # Close the WebDriver
    driver.quit()

start_time = time.time()
scrape_no_gui('https://www.jbsa.mil/News/News/Article/616720/5-things-you-may-not-know-about-the-end-of-world-war-ii/')
end_time = time.time()
print(f"Time taken: {end_time - start_time} seconds")