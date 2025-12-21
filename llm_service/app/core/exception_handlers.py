"""
Global exception handlers for FastAPI application.
Provides centralized error handling, logging, and consistent error responses.
"""
import logging
import traceback
from typing import Any, Awaitable, Callable, Optional

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger(__name__)


class ErrorResponse:
    """Standardized error response structure."""

    @staticmethod
    def create(
        status_code: int,
        error_type: str,
        message: str,
        detail: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> dict[str, Any]:
        response: dict[str, Any] = {
            "success": False,
            "error": {
                "type": error_type,
                "status_code": status_code,
                "message": message,
            },
        }
        if detail:
            response["error"]["detail"] = detail
        if correlation_id:
            response["correlation_id"] = correlation_id
        return response


def get_correlation_id(request: Request) -> Optional[str]:
    """Extract correlation ID from request headers."""
    for header in ["X-Correlation-ID", "X-Request-ID", "Request-ID", "Correlation-ID"]:
        if value := request.headers.get(header):
            return value
    return None


async def unhandled_exception_handler(request: Request, exc: Exception) -> Response:
    """
    Handle all unhandled exceptions (500 Internal Server Error).
    Logs full stack trace for debugging.
    """
    correlation_id = get_correlation_id(request)

    logger.error(
        "Unhandled exception | method=%s | path=%s | correlation_id=%s | error=%s",
        request.method,
        request.url.path,
        correlation_id,
        str(exc),
    )
    logger.error("Stack trace:\n%s", traceback.format_exc())

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ErrorResponse.create(
            status_code=500,
            error_type="InternalServerError",
            message="An unexpected error occurred",
            detail=str(exc) if logger.isEnabledFor(logging.DEBUG) else None,
            correlation_id=correlation_id,
        ),
    )


async def http_exception_handler(
    request: Request, exc: StarletteHTTPException
) -> Response:
    """
    Handle HTTP exceptions (4xx and 5xx from HTTPException).
    Includes 404 Not Found, 403 Forbidden, etc.
    """
    correlation_id = get_correlation_id(request)

    log_level = logging.WARNING if 400 <= exc.status_code < 500 else logging.ERROR
    logger.log(
        log_level,
        "HTTP exception | method=%s | path=%s | status=%d | correlation_id=%s | detail=%s",
        request.method,
        request.url.path,
        exc.status_code,
        correlation_id,
        exc.detail,
    )

    # Map status codes to error types
    error_types = {
        400: "BadRequest",
        401: "Unauthorized",
        403: "Forbidden",
        404: "NotFound",
        405: "MethodNotAllowed",
        409: "Conflict",
        422: "UnprocessableEntity",
        429: "TooManyRequests",
        500: "InternalServerError",
        502: "BadGateway",
        503: "ServiceUnavailable",
        504: "GatewayTimeout",
    }
    error_type = error_types.get(exc.status_code, "HTTPError")

    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse.create(
            status_code=exc.status_code,
            error_type=error_type,
            message=str(exc.detail),
            correlation_id=correlation_id,
        ),
    )


async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> Response:
    """
    Handle request validation errors (422 Unprocessable Entity).
    Provides detailed field-level validation errors.
    """
    correlation_id = get_correlation_id(request)

    # Format validation errors for better readability
    errors = []
    for error in exc.errors():
        loc = " -> ".join(str(l) for l in error["loc"])
        errors.append({"field": loc, "message": error["msg"], "type": error["type"]})

    logger.warning(
        "Validation error | method=%s | path=%s | correlation_id=%s | errors=%s",
        request.method,
        request.url.path,
        correlation_id,
        errors,
    )

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": {
                "type": "ValidationError",
                "status_code": 422,
                "message": "Request validation failed",
                "errors": errors,
            },
            "correlation_id": correlation_id,
        },
    )


class ErrorLoggingMiddleware(BaseHTTPMiddleware):
    """
    Middleware to catch errors that occur before route execution.
    Also logs all requests for debugging purposes.
    """

    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        correlation_id = get_correlation_id(request)

        logger.debug(
            "Request started | method=%s | path=%s | correlation_id=%s",
            request.method,
            request.url.path,
            correlation_id,
        )

        try:
            response = await call_next(request)

            # Log 4xx and 5xx responses
            if response.status_code >= 400:
                log_level = (
                    logging.WARNING if response.status_code < 500 else logging.ERROR
                )
                logger.log(
                    log_level,
                    "Request completed with error | method=%s | path=%s | status=%d | correlation_id=%s",
                    request.method,
                    request.url.path,
                    response.status_code,
                    correlation_id,
                )
            else:
                logger.debug(
                    "Request completed | method=%s | path=%s | status=%d | correlation_id=%s",
                    request.method,
                    request.url.path,
                    response.status_code,
                    correlation_id,
                )

            return response

        except Exception as exc:
            # This catches errors that occur in middleware or before route execution
            logger.error(
                "Middleware error | method=%s | path=%s | correlation_id=%s | error=%s",
                request.method,
                request.url.path,
                correlation_id,
                str(exc),
            )
            logger.error("Stack trace:\n%s", traceback.format_exc())

            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content=ErrorResponse.create(
                    status_code=500,
                    error_type="InternalServerError",
                    message="An error occurred processing the request",
                    correlation_id=correlation_id,
                ),
            )


def register_exception_handlers(app: FastAPI) -> None:
    """
    Register all exception handlers with the FastAPI application.

    Usage:
        from app.core.exception_handlers import register_exception_handlers

        app = FastAPI()
        register_exception_handlers(app)
    """
    # Add middleware first (executes for every request)
    app.add_middleware(ErrorLoggingMiddleware)

    # Register exception handlers
    app.add_exception_handler(Exception, unhandled_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler) # type: ignore
    app.add_exception_handler(RequestValidationError, validation_exception_handler) # type: ignore

    logger.info("Global exception handlers registered")
