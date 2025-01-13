#pylint: disable=broad-exception-caught
#pylint: disable=line-too-long
"""Transformers for the HTML content."""
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup
import re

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

def extract_metadata(metadata, html):
    """Extract metadata from the HTML content."""
    title = None
    description = None
    favicon = None
    language = None
    keywords = None
    robots = None
    og_title = None
    og_description = None
    og_url = None
    og_image = None
    og_audio = None
    og_determiner = None
    og_locale = None
    og_locale_alternate = None
    og_site_name = None
    og_video = None
    dc_terms_created = None
    dc_date_created = None
    dc_date = None
    dc_terms_type = None
    dc_type = None
    dc_terms_audience = None
    dc_terms_subject = None
    dc_subject = None
    dc_description = None
    dc_terms_keywords = None
    modified_time = None
    published_time = None
    article_tag = None
    article_section = None
    custom_metadata = {}

    soup = BeautifulSoup(html, 'html.parser')

    try:
        title = soup.title.string.strip() if soup.title else None
        description = soup.find('meta', attrs={'name': 'description'}).get('content') if soup.find('meta', attrs={'name': 'description'}) else None

        favicon_link = (soup.find('link', rel='icon') or
                        soup.find('link', rel=lambda x: x and 'icon' in x)).get('href') if soup.find('link', rel='icon') or soup.find('link', rel=lambda x: x and 'icon' in x) else None
        if favicon_link:
            base_url = '{uri.scheme}://{uri.netloc}'.format(uri=urlparse(metadata['url']))
            favicon = favicon_link if favicon_link.startswith('http') else f'{base_url}{favicon_link}'

        language = soup.html.get('lang') if soup.html else None
        keywords = soup.find('meta', attrs={'name': 'keywords'}).get('content') if soup.find('meta', attrs={'name': 'keywords'}) else None
        robots = soup.find('meta', attrs={'name': 'robots'}).get('content') if soup.find('meta', attrs={'name': 'robots'}) else None
        og_title = soup.find('meta', property='og:title').get('content') if soup.find('meta', property='og:title') else None
        og_description = soup.find('meta', property='og:description').get('content') if soup.find('meta', property='og:description') else None
        og_url = soup.find('meta', property='og:url').get('content') if soup.find('meta', property='og:url') else None
        og_image = soup.find('meta', property='og:image').get('content') if soup.find('meta', property='og:image') else None
        og_audio = soup.find('meta', property='og:audio').get('content') if soup.find('meta', property='og:audio') else None
        og_determiner = soup.find('meta', property='og:determiner').get('content') if soup.find('meta', property='og:determiner') else None
        og_locale = soup.find('meta', property='og:locale').get('content') if soup.find('meta', property='og:locale') else None
        og_locale_alternate = [meta.get('content') for meta in soup.findAll('meta', property='og:locale:alternate')] if soup.findAll('meta', property='og:locale:alternate') else None
        og_site_name = soup.find('meta', property='og:site_name').get('content') if soup.find('meta', property='og:site_name') else None
        og_video = soup.find('meta', property='og:video').get('content') if soup.find('meta', property='og:video') else None
        article_section = soup.find('meta', attrs={'name': 'article:section'}).get('content') if soup.find('meta', attrs={'name': 'article:section'}) else None
        article_tag = soup.find('meta', attrs={'name': 'article:tag'}).get('content') if soup.find('meta', attrs={'name': 'article:tag'}) else None
        published_time = soup.find('meta', property='article:published_time').get('content') if soup.find('meta', property='article:published_time') else None
        modified_time = soup.find('meta', property='article:modified_time').get('content') if soup.find('meta', property='article:modified_time') else None
        dc_terms_keywords = soup.find('meta', attrs={'name': 'dcterms.keywords'}).get('content') if soup.find('meta', attrs={'name': 'dcterms.keywords'}) else None
        dc_description = soup.find('meta', attrs={'name': 'dc.description'}).get('content') if soup.find('meta', attrs={'name': 'dc.description'}) else None
        dc_subject = soup.find('meta', attrs={'name': 'dc.subject'}).get('content') if soup.find('meta', attrs={'name': 'dc.subject'}) else None
        dc_terms_subject = soup.find('meta', attrs={'name': 'dcterms.subject'}).get('content') if soup.find('meta', attrs={'name': 'dcterms.subject'}) else None
        dc_terms_audience = soup.find('meta', attrs={'name': 'dcterms.audience'}).get('content') if soup.find('meta', attrs={'name': 'dcterms.audience'}) else None
        dc_type = soup.find('meta', attrs={'name': 'dc.type'}).get('content') if soup.find('meta', attrs={'name': 'dc.type'}) else None
        dc_terms_type = soup.find('meta', attrs={'name': 'dcterms.type'}).get('content') if soup.find('meta', attrs={'name': 'dcterms.type'}) else None
        dc_date = soup.find('meta', attrs={'name': 'dc.date'}).get('content') if soup.find('meta', attrs={'name': 'dc.date'}) else None
        dc_date_created = soup.find('meta', attrs={'name': 'dc.date.created'}).get('content') if soup.find('meta', attrs={'name': 'dc.date.created'}) else None
        dc_terms_created = soup.find('meta', attrs={'name': 'dcterms.created'}).get('content') if soup.find('meta', attrs={'name': 'dcterms.created'}) else None

        try:
            for meta in soup.find_all('meta'):
                name = meta.get('name') or meta.get('property')
                content = meta.get('content')
                if name and content:
                    if name not in custom_metadata:
                        custom_metadata[name] = content
                    elif isinstance(custom_metadata[name], list):
                        custom_metadata[name].append(content)
                    else:
                        custom_metadata[name] = [custom_metadata[name], content]
        except Exception as e:
            print(f"Error extracting custom metadata: {e}")

    except Exception as e:
        print(f"Error extracting metadata: {e}")

    return {
        'title': title,
        'description': description,
        'favicon': favicon,
        'language': language,
        'keywords': keywords,
        'robots': robots,
        'ogTitle': og_title,
        'ogDescription': og_description,
        'ogUrl': og_url,
        'ogImage': og_image,
        'ogAudio': og_audio,
        'ogDeterminer': og_determiner,
        'ogLocale': og_locale,
        'ogLocaleAlternate': og_locale_alternate,
        'ogSiteName': og_site_name,
        'ogVideo': og_video,
        'dcTermsCreated': dc_terms_created,
        'dcDateCreated': dc_date_created,
        'dcDate': dc_date,
        'dcTermsType': dc_terms_type,
        'dcType': dc_type,
        'dcTermsAudience': dc_terms_audience,
        'dcTermsSubject': dc_terms_subject,
        'dcSubject': dc_subject,
        'dcDescription': dc_description,
        'dcTermsKeywords': dc_terms_keywords,
        'modifiedTime': modified_time,
        'publishedTime': published_time,
        'articleTag': article_tag,
        'articleSection': article_section,
        'scrapeId': metadata['id'],
        **custom_metadata,
    }

def extract_text_only(html: str) -> str:
    """Extract the text content from the HTML."""
    soup = BeautifulSoup(html, "html.parser")
    return soup.get_text()

def extract_images_and_captions(html_content, base_url=None):
    """Extract images and their captions from the HTML content, ignoring small images."""
    def is_valid_image(img):
        """Check if the image has dimensions greater than the threshold."""
        width = img.get('width')
        height = img.get('height')
        try:
            if (width and int(width) <= 150) or (height and int(height) <= 150):
                return False
        except ValueError:
            pass  # If dimensions are not valid integers, include the image
        return True

    soup = BeautifulSoup(html_content, 'html.parser')
    images_info = []

    # First, handle <figure> tags with <figcaption>
    for figure in soup.find_all('figure'):
        img = figure.find('img')
        if img and is_valid_image(img):
            img_url = img.get('src')
            if base_url:
                img_url = urljoin(base_url, img_url)
            caption_tag = figure.find('figcaption')
            caption = caption_tag.get_text(strip=True) if caption_tag else img.get('alt', 'No caption found')
            if caption is not None or caption != '':
                # Check if the image URL ends with a valid image format extension
                if re.search(r'\.(jpg|jpeg|png|gif|webp)$', img_url, re.IGNORECASE):
                    images_info.append({'image_url': img_url, 'caption': caption})

    # Next, handle <img> tags not inside <figure>
    for img in soup.find_all('img'):
        # Skip if already processed inside a <figure> or invalid image
        if img.find_parent('figure') or not is_valid_image(img):
            continue

        img_url = img.get('src')
        if base_url:
            img_url = urljoin(base_url, img_url)

        # Try to find a caption in the next sibling
        caption = None
        possible_captions = []
        parent = img.parent
        if parent:
            # Look for sibling tags after the image
            for sibling in parent.find_all_next():
                if sibling.name in ['p', 'span', 'div'] and sibling.get_text(strip=True):
                    possible_captions.append(sibling.get_text(strip=True))
                    break  # Assume the first suitable sibling is the caption
                elif sibling.name == 'img':
                    break  # Next image found, no caption for this one
        if possible_captions:
            caption = possible_captions[0]
        else:
            # Fallback to alt attribute
            caption = img.get('alt', 'No caption found')

        if caption is not None or caption != '':
            if re.search(r'\.(jpg|jpeg|png|gif|webp)$', img_url, re.IGNORECASE):
                images_info.append({'image_url': img_url, 'caption': caption})

    return images_info
