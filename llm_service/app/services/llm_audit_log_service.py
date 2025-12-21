"""
LLM Audit Log service for recording LLM API usage.
Tracks token usage, costs, and request metadata for billing and analytics.
"""
import uuid
from decimal import Decimal
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.generated import LLMAuditLogs


class LLMAuditLogService:
    """
    Service for creating and managing LLM audit log entries.

    Records LLM API requests with:
    - Token usage (input/output)
    - Cost calculations
    - Request metadata (endpoint, model)
    - User and correlation information
    """

    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_audit_log(
        self,
        *,
        user_id: str,
        endpoint: str,
        http_method: str,
        input_tokens: int,
        output_tokens: int,
        cost: Decimal,
        model: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> LLMAuditLogs:
        """
        Create a new LLM audit log entry.

        Args:
            user_id: The user ID making the request
            endpoint: The API endpoint called
            http_method: HTTP method (GET, POST, etc.)
            input_tokens: Number of input tokens consumed
            output_tokens: Number of output tokens generated
            cost: Total cost of the request
            model: The LLM model used (optional)
            ip_address: Client IP address (optional)
            user_agent: Client user agent string (optional)
            correlation_id: Request correlation ID for tracing (optional)

        Returns:
            The created LLMAuditLogs entity
        """
        audit_log = LLMAuditLogs(
            Id=uuid.uuid4(),
            UserId=user_id,
            Endpoint=endpoint,
            HttpMethod=http_method,
            InputTokens=input_tokens,
            OutputTokens=output_tokens,
            Cost=cost,
            Model=model,
            IpAddress=ip_address,
            UserAgent=user_agent,
            CorrelationId=correlation_id,
        )

        self.session.add(audit_log)
        await self.session.commit()
        await self.session.refresh(audit_log)

        return audit_log

    async def log_request(
        self,
        *,
        user_id: str,
        endpoint: str,
        http_method: str,
        input_tokens: int,
        output_tokens: int,
        cost: Decimal,
        model: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        correlation_id: Optional[str] = None,
    ) -> LLMAuditLogs:
        """
        Convenience method for logging an LLM request.
        """
        return await self.create_audit_log(
            user_id=user_id,
            endpoint=endpoint,
            http_method=http_method,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cost=cost,
            model=model,
            ip_address=ip_address,
            user_agent=user_agent,
            correlation_id=correlation_id,
        )


def get_llm_audit_log_service(session: AsyncSession) -> LLMAuditLogService:
    """
    Factory function for creating LLMAuditLogService instances.

    Usage in FastAPI routes:
        @router.post("/some-endpoint")
        async def some_endpoint(
            db: AsyncSession = Depends(get_db),
            audit_service: LLMAuditLogService = Depends(lambda db=Depends(get_db): get_llm_audit_log_service(db))
        ):
            ...

    Or simpler with a dedicated dependency:
        async def get_audit_service(db: AsyncSession = Depends(get_db)) -> LLMAuditLogService:
            return get_llm_audit_log_service(db)
    """
    return LLMAuditLogService(session)
