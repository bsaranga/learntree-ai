from strip_tags import strip_tags
from density import normalize_text, split_text_into_chunks

from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

options = Options()
options.add_argument("--headless=new")
options.add_argument("start-maximized")
options.add_argument("--disable-blink-features=AutomationControlled")
options.add_experimental_option("excludeSwitches", ["enable-automation"])
options.add_experimental_option('useAutomationExtension', False)

# Set up the Chrome WebDriver (automatically downloads the correct version of ChromeDriver)
driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
driver.execute_cdp_cmd('Network.setUserAgentOverride', {"userAgent": 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36'})

# Specify the target URL
url = 'https://www.dcceew.gov.au/environment/protection/npi/substances/fact-sheets/sulfuric-acid'

# Open the webpage
driver.get(url)

# Scrape the entire page content (HTML)
page_content = driver.page_source

# Optionally, print or save the content
for chunk in split_text_into_chunks(normalize_text(strip_tags(page_content, minify=True)), 2000):
    print(chunk)
    print('\n\n')

# Close the WebDriver
driver.quit()
