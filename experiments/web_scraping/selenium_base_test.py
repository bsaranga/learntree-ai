from seleniumbase import SB
from strip_tags import strip_tags

with SB(uc=True, xvfb=True) as sb:
    sb.driver.uc_open_with_reconnect("https://www.sciencedirect.com/science/article/pii/S2589004224020248", 4)
    page_html = sb.driver.get_page_source()
    stripped = strip_tags(page_html, minify=True, keep_tags=['table', 'caption', 'tbody' 'tr', 'th', 'td', 'image'], all_attrs=True)
    print(stripped)
