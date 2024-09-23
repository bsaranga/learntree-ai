import logging
import os
from fastapi import Request
from fastapi.responses import JSONResponse
import jwt
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

whitelist = ["/docs", "/openapi.json"]

class JwtMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):
        
        if request.url.path not in whitelist:

            token = request.cookies.get("learntree_token")

            if token is None:
                return JSONResponse(status_code=401, content={"error": "Unauthorized"})

            AUTH_SECRET = os.getenv("AUTH_SECRET")
            AUDIENCE = os.getenv("AUTH_AUDIENCE")
            ISSUER = os.getenv("AUTH_ISSUER")

            if not AUTH_SECRET:
                logging.error("AUTH_SECRET is not set")
                return JSONResponse(status_code=500, content={"error": "Internal Server Error"})
            
            if not AUDIENCE:
                logging.error("AUDIENCE is not set")
                return JSONResponse(status_code=500, content={"error": "Internal Server Error"})
            
            if not ISSUER:
                logging.error("ISSUER is not set")
                return JSONResponse(status_code=500, content={"error": "Internal Server Error"})

            try:
                payload = jwt.decode(token, AUTH_SECRET, algorithms=["HS256"], audience=AUDIENCE, issuer=ISSUER)
                request.state.user = payload
            except jwt.ExpiredSignatureError as e:
                error_message = str(e)
                logging.error(f"Token has expired: {error_message}")
                return JSONResponse(status_code=401, content={"error": "Token has expired"})
            except jwt.InvalidTokenError as e:
                error_message = str(e)
                logging.error(f"Invalid token: {error_message}")
                return JSONResponse(status_code=401, content={"error": "Invalid token"})
    
        return await call_next(request)