"""
This middleware validates the Gen AI model.
"""
import logging
from typing import List, Tuple
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

async def check_model_availability(model_name: str) -> bool:
    """
    Check if the Gen AI model is available.
    """
    pool_provider = AsyncConnectionPoolProvider._instance # pylint: disable=protected-access
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                model_avail = await cur.execute(
                    "select exists ( select 1 as does_exist from public.\"ModelPricing\" where model = %s )", 
                (model_name,))
                res = await model_avail.fetchone()
                return bool(res[0])
        except Exception as e:
            await conn.rollback()
            logging.error("An error occurred: %s", e)

class GenAIModelValidation(BaseHTTPMiddleware):
    """
    Middleware to validate the Gen AI model.
    """
    def __init__(self, app, ignore_for: List[Tuple[str, str]] = None):
        super().__init__(app)
        self.ignore_for = ignore_for

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):

        if self.ignore_for is not None and any(
                request.url.path == path and request.method == method
                for method, path in self.ignore_for):
            return await call_next(request)

        try:
            model_avail = await check_model_availability(request.headers.get("GenAIModel"))
            if not model_avail:
                return JSONResponse(
                    status_code=400,
                    content={"error": "Gen AI Model not supported"}
                )
        except Exception as e:
            error_message = str(e)
            logging.error("Model validation failed: %s", error_message)
            return JSONResponse(
                status_code=500,
                content={"error": "Gen AI Model Validation Failure"}
            )
        return await call_next(request)
