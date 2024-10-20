import logging
from fastapi import Request
from fastapi.responses import JSONResponse
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from typing import List, Tuple

async def checkModelAvailability(model_name: str) -> bool:
    pool_provider = AsyncConnectionPoolProvider._instance
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                model_avail = await cur.execute("select exists ( select 1 as does_exist from public.\"ModelPricing\" where model = %s )", (model_name,))
                res = await model_avail.fetchone()
                return bool(res[0])
        except Exception as e:
            await conn.rollback()
            logging.error(f"An error occurred: {e}")

class GenAIModelValidation(BaseHTTPMiddleware):
    def __init__(self, app, ignore_for: List[Tuple[str, str]] = []):
        super().__init__(app)
        self.ignore_for = ignore_for

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):
        
        if any(request.url.path == path and request.method == method for method, path in self.ignore_for):
            return await call_next(request)
        
        try:
            model_avail = await checkModelAvailability(request.headers.get("GenAIModel"))
            if (not model_avail):
                return JSONResponse(status_code=400, content={"error": "Gen AI Model not supported"})
        except Exception as e:
            error_message = str(e)
            logging.error(f"Model validation failed: {error_message}")
            return JSONResponse(status_code=500, content={"error": "Gen AI Model Validation Failure"})
    
        return await call_next(request)