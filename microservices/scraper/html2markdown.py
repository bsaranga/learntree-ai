"""Convert HTML content to markdown."""
import asyncio
import ctypes
from urllib.parse import urlparse

async def parse(raw_html: str, url: str) -> str:
    """Convert the HTML content to markdown."""

    def sync_parse(raw_html: str, url: str) -> str:
        """Convert the HTML content to markdown synchronously."""
        parsed_url = urlparse(url)
        host_url = f"{parsed_url.scheme}://{parsed_url.netloc}"

        lib = ctypes.cdll.LoadLibrary('./html2markdown/index.so')

        convert = lib.convert
        convert.argtypes = [ctypes.c_char_p, ctypes.c_char_p]
        convert.restype = ctypes.c_char_p
        out = convert(
            raw_html.encode('utf-8'),
            host_url.encode('utf-8')
        )

        out_bytes = ctypes.string_at(out)
        out_str = out_bytes.decode('utf-8')

        return out_str

    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, sync_parse, raw_html, url)

async def parse_gh_flavored(raw_html: str) -> str:
    """Convert the HTML content to markdown."""

    def sync_parse_gh(raw_html: str) -> str:
        """Convert the HTML content to markdown synchronously."""

        lib = ctypes.cdll.LoadLibrary('./html2markdown/gh_flavored_md.so')

        convert = lib.convert
        convert.argtypes = [ctypes.c_char_p]
        convert.restype = ctypes.c_char_p
        out = convert(
            raw_html.encode('utf-8')
        )

        out_bytes = ctypes.string_at(out)
        out_str = out_bytes.decode('utf-8')

        return out_str

    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, sync_parse_gh, raw_html)
