"""
Request context extraction for LLM audit logging.

Provides a clean mechanism to extract request metadata from FastAPI requests
for use in audit logging, following the single responsibility principle.
"""
from dataclasses import dataclass
from typing import Optional
import uuid

from fastapi import Request


@dataclass(frozen=True)
class RequestContext:
    """
    Immutable container for request metadata needed by LLM audit logging.

    Extracted from FastAPI Request object and provides a clean interface
    for services that need request information without coupling to FastAPI.

    Attributes:
        endpoint: The URL path of the request (e.g., "/api/guardrail/validate")
        http_method: HTTP method (GET, POST, PUT, DELETE, etc.)
        ip_address: Client IP address, considering X-Forwarded-For for proxies
        user_agent: Client user agent string
        correlation_id: Request correlation ID for distributed tracing
    """

    endpoint: str
    http_method: str
    ip_address: Optional[str]
    user_agent: Optional[str]
    correlation_id: str
    user_id: str

def extract_user_id(request: Request) -> Optional[str]:
    """
    Extract the user ID from the request headers.

    Args:
        request: The FastAPI request object

    Returns:
        The user ID from X-User-Id header, or None if not present
    """
    return request.headers.get("X-User-Id")


def extract_client_ip(request: Request) -> Optional[str]:
    """
    Extract the client IP address from the request.

    Handles proxy scenarios by checking X-Forwarded-For header first,
    then falls back to the direct client host.

    Args:
        request: The FastAPI request object

    Returns:
        The client IP address, or None if unavailable
    """
    # Check for X-Forwarded-For header (common in proxy/load balancer setups)
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # X-Forwarded-For can contain multiple IPs; the first is the original client
        return forwarded_for.split(",")[0].strip()

    # Fall back to direct client host
    if request.client:
        return request.client.host

    return None


def extract_correlation_id(request: Request) -> str:
    """
    Extract or generate a correlation ID for request tracing.

    Checks common correlation ID headers, generating a new UUID if none exists.

    Args:
        request: The FastAPI request object

    Returns:
        The correlation ID (existing or newly generated)
    """
    # Check common correlation ID headers
    correlation_headers = [
        "X-Correlation-ID",
        "X-Request-ID",
        "Request-ID",
        "Correlation-ID",
    ]

    for header in correlation_headers:
        correlation_id = request.headers.get(header)
        if correlation_id:
            return correlation_id

    # Generate a new correlation ID if none provided
    return str(uuid.uuid4())


def extract_request_context(request: Request) -> RequestContext:
    """
    Extract all relevant request metadata into a RequestContext object.

    This is the main extraction function that combines all individual
    extractors into a single immutable context object.

    Args:
        request: The FastAPI request object

    Returns:
        A RequestContext containing all extracted metadata
    """
    return RequestContext(
        endpoint=str(request.url.path),
        http_method=request.method,
        ip_address=extract_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
        correlation_id=extract_correlation_id(request),
        user_id=extract_user_id(request) or "anonymous",
    )


async def get_request_context(request: Request) -> RequestContext:
    """
    FastAPI dependency for injecting RequestContext.

    Usage in routes:
        from app.core.request_context import get_request_context, RequestContext

        @router.post("/endpoint")
        async def endpoint(
            request_ctx: RequestContext = Depends(get_request_context)
        ):
            # Use request_ctx.endpoint, request_ctx.ip_address, etc.
            ...

    Args:
        request: Injected by FastAPI

    Returns:
        RequestContext with extracted request metadata
    """
    return extract_request_context(request)
