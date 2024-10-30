"""
This module contains the middleware for JWT authentication.
"""
import os
import logging
from typing import List, Tuple
from jwt import decode, ExpiredSignatureError, InvalidTokenError
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint

from presentation.utils.common import url_path_matcher

whitelist = ["/docs", "/openapi.json"]

class JwtMiddleware(BaseHTTPMiddleware):
    """
    Middleware for JWT authentication.
    """
    def __init__(self, app, ignore_for: List[Tuple[str, str]] = None):
        super().__init__(app)
        self.ignore_for = ignore_for

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):

        if self.ignore_for is not None:
            method_path_tuple = (request.method, request.url.path)
            for method_path_tuple in self.ignore_for:
                if (request.method == method_path_tuple[0]
                    and url_path_matcher(request.url.path, method_path_tuple[1])):
                    return await call_next(request)

        token = request.cookies.get("learntree_token")

        if token is None:
            return JSONResponse(status_code=401, content={"error": "Unauthorized"})

        auth_secret = os.getenv("AUTH_SECRET")
        audience = os.getenv("AUTH_AUDIENCE")
        issuer = os.getenv("AUTH_ISSUER")

        if not auth_secret:
            logging.error("AUTH_SECRET is not set")
            return JSONResponse(status_code=500, content={"error": "Internal Server Error"})

        if not audience:
            logging.error("AUDIENCE is not set")
            return JSONResponse(status_code=500, content={"error": "Internal Server Error"})

        if not issuer:
            logging.error("ISSUER is not set")
            return JSONResponse(status_code=500, content={"error": "Internal Server Error"})

        try:
            payload = decode(
                token, auth_secret, algorithms=["HS256"],
                audience=audience, issuer=issuer
            )
            request.state.user = payload
        except ExpiredSignatureError as e:
            error_message = str(e)
            logging.error("Token has expired: %s", error_message)
            return JSONResponse(status_code=401, content={"error": "Token has expired"})
        except InvalidTokenError as e:
            error_message = str(e)
            logging.error("Invalid token: %s", error_message)
            return JSONResponse(status_code=401, content={"error": "Invalid token"})
        return await call_next(request)
