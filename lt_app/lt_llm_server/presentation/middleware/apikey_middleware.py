"""
This middleware implements an API key validation mechanism.
"""
import os
import logging
from typing import List, Tuple
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint

from presentation.utils.common import url_path_matcher

whitelist = ["/docs", "/openapi.json"]

class ApiKeyMiddleware(BaseHTTPMiddleware):
    """
    Middleware to validate the API key.
    """
    def __init__(self, app, activated_for: List[Tuple[str, str]] | None = None):
        super().__init__(app)
        self.activated_for = activated_for

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):

        activated = False

        if self.activated_for:
            method_path_tuple = (request.method, request.url.path)
            for method_path_tuple in self.activated_for:
                if (request.method == method_path_tuple[0]
                    and url_path_matcher(request.url.path, method_path_tuple[1])):
                    activated = True
                    break
                else:
                    activated = False
                    return await call_next(request)

        if activated:
            try:
                incoming_api_key = request.headers.get("X-API-Key")
                server_api_key = os.getenv("API_KEY")
                if incoming_api_key != server_api_key:
                    raise RuntimeError("Invalid API Key")
            except Exception as e:
                error_message = str(e)
                logging.error(error_message)
                return JSONResponse(status_code=401, content={"error": "Invalid API Key"})

        return await call_next(request)
