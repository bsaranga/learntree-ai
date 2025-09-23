"""
This module contains the middleware for JWT authentication.
"""
import os
import logging
from typing import List, Tuple
from jwt import decode, InvalidAudienceError, InvalidIssuerError, ExpiredSignatureError, InvalidTokenError
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from presentation.utils.common import url_path_matcher
from jwks_client import get_jwks_client

whitelist = ["/docs", "/openapi.json"]

class JwtMiddleware(BaseHTTPMiddleware):
    """
    Middleware for JWT authentication.
    """
    def __init__(self, app, ignore_for: List[Tuple[str, str]] = None):
        super().__init__(app)
        self.ignore_for = ignore_for

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):

        logging.debug(f"JwtMiddleware: {request.method} {request.url.path}")

        if self.ignore_for is not None:
            method_path_tuple = (request.method, request.url.path)
            for method_path_tuple in self.ignore_for:
                if (request.method == method_path_tuple[0]
                    and url_path_matcher(request.url.path, method_path_tuple[1])):
                    return await call_next(request)

        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return JSONResponse(status_code=401, content={"detail": "Missing or invalid token"})

        token = auth_header.split(" ")[1]
        audience = os.getenv("AUTH0_AUDIENCE")
        issuer = f"https://{os.getenv("AUTH0_DOMAIN")}/"

        signing_key = get_jwks_client().get_signing_key_from_jwt(token)

        try:
            payload = decode(token, signing_key, 
                algorithms=["RS256"],
                audience=audience, 
                issuer=issuer,
                options={
                    "verify_signature": True
                }
            )
            request.state.user = payload
        except ExpiredSignatureError:
            return JSONResponse(status_code=401, content={"detail": "Token expired"})
        except InvalidIssuerError:
            return JSONResponse(status_code=401, content={"detail": "Invalid issuer"})
        except InvalidAudienceError:
            return JSONResponse(status_code=401, content={"detail": "Invalid audience"})
        except InvalidTokenError as e:
            return JSONResponse(status_code=401, content={"detail": f"Invalid token: {str(e)}"})

        return await call_next(request)
