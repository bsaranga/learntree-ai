#pylint: disable=broad-exception-caught
"""Module for calling Bright Data APIs."""

from typing import Optional
import httpx
from httpx import HTTPStatusError, RequestError
from config import get_settings

async def webunlocker(url: str, zone: str, out_format: str, method: str) -> Optional[str]:
    """Scrape URL via Bright Data Web Unlocker API."""

    root = get_settings().bd_webunlocker_root
    token = get_settings().token
    headers = {
        "Authorization": "Bearer " + token
    }

    async with httpx.AsyncClient() as client:
        try:
            response =  await client.post(f"{root}/request", json={
                "url": url,
                "zone": zone,
                "format": out_format,
                "method": method
            }, headers=headers)

            return response.content.decode("utf-8")

        except HTTPStatusError as http_err:
            print(f"HTTP status error: {http_err.response.status_code} - {http_err}")
            raise http_err
        except RequestError as req_err:
            print(f"An error occurred during the request: {req_err}")
        except Exception as err:
            print(f"An unexpected error occurred: {err}")

    return None
