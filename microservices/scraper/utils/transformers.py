"""Transformers for the HTML content."""
from bs4 import BeautifulSoup

def filter_raw_html(html: str) -> str:
    """Remove specific tags from the HTML content."""
    soup = BeautifulSoup(html, "html.parser")

    excluded_tags = [
        "header",
        "footer",
        "nav",
        "aside",
        ".header",
        ".top",
        ".navbar",
        "#header",
        ".footer",
        ".bottom",
        "#footer",
        ".sidebar",
        ".side",
        ".aside",
        "#sidebar",
        ".modal",
        ".popup",
        "#modal",
        ".overlay",
        ".ad",
        ".ads",
        ".advert",
        "#ad",
        ".lang-selector",
        ".language",
        "#language-selector",
        ".social",
        ".social-media",
        ".social-links",
        "#social",
        ".menu",
        ".navigation",
        "#nav",
        ".breadcrumbs",
        "#breadcrumbs",
        ".share",
        "#share",
        ".widget",
        "#widget",
        ".cookie",
        "#cookie"
    ]

    for item in excluded_tags:
        if item.startswith("."):  # Exclude elements by class
            class_name = item[1:]
            for match in soup.find_all(class_=class_name):
                match.decompose()
        elif item.startswith("#"):  # Exclude elements by ID
            id_name = item[1:]
            for match in soup.find_all(id=id_name):
                match.decompose()
        else:  # Exclude elements by tag name
            for match in soup.find_all(item):
                match.decompose()

    return str(soup)
