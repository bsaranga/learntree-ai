"""
This middleware validates the Gen AI model.
"""
import logging
from typing import List, Tuple
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from application.services.memcache_service import MemCacheService
from presentation.utils.common import url_path_matcher

class GenAIModelValidation(BaseHTTPMiddleware):
    """
    Middleware to validate the Gen AI model.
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
                all_models = MemCacheService.get_model_pricing_cache()
                if not any(model.model == request.headers.get("GenAIModel") for model in all_models):
                    return JSONResponse(
                        status_code=400,
                        content={"error": "Unsupported Gen AI Model"}
                    )
            except Exception as e:
                error_message = str(e)
                logging.error("Model validation failed: %s", error_message)
                return JSONResponse(
                    status_code=500,
                    content={"error": "Gen AI Model Validation Failure"}
                )
        return await call_next(request)
