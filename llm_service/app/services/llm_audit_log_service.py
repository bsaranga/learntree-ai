"""
LLM Audit Log service for recording LLM API usage.
Tracks token usage, costs, and request metadata for billing and analytics.
"""
import uuid
from decimal import Decimal
from typing import Optional

from app.core.database import execute_write
from app.core.request_context import RequestContext
from app.models.entities import LLMAuditLog
from app.services.model_pricing_service import ModelPricingService


class LLMAuditLogService:
    """
    Service for creating and managing LLM audit log entries.

    Records LLM API requests with:
    - Token usage (input/output)
    - Cost calculations
    - Request metadata (endpoint, model)
    - User and correlation information
    """

    def __init__(
        self,
        pricing_service: ModelPricingService,
        request_ctx: RequestContext,
    ):
        self.pricing_service = pricing_service
        self.request_ctx = request_ctx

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
    ) -> LLMAuditLog:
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
            The created LLMAuditLog entity
        """
        log_id = uuid.uuid4()

        await execute_write(
            '''
            INSERT INTO "LLMAuditLogs" (
                "Id", "UserId", "Endpoint", "HttpMethod", "InputTokens",
                "OutputTokens", "Cost", "Model", "IpAddress", "UserAgent", "CorrelationId"
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ''',
            (log_id, user_id, endpoint, http_method, input_tokens,
             output_tokens, cost, model, ip_address, user_agent, correlation_id)
        )

        return LLMAuditLog(
            Id=log_id,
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
    ) -> LLMAuditLog:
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

    async def llm_audit_log(
        self,
        model_name: str,
        input_tokens: int,
        output_tokens: int,
    ) -> None:
        """
        Calculate cost and log audit entry using injected dependencies.

        This method uses the pricing_service and request_ctx injected via the constructor.

        Usage in routes:
            @router.post("/endpoint")
            async def endpoint(
                audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service)
            ):
                # ... do LLM call ...
                await audit_service.llm_audit_log(
                    model_name="gpt-4",
                    input_tokens=100,
                    output_tokens=50,
                )

        Args:
            model_name: The LLM model name used
            input_tokens: Number of input tokens consumed
            output_tokens: Number of output tokens generated
        """
        cost = await self.pricing_service.calculate_cost(
            model_name=model_name,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
        )

        await self.log_request(
            user_id=self.request_ctx.user_id,
            endpoint=self.request_ctx.endpoint,
            http_method=self.request_ctx.http_method,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cost=cost,
            model=model_name,
            ip_address=self.request_ctx.ip_address,
            user_agent=self.request_ctx.user_agent,
            correlation_id=self.request_ctx.correlation_id,
        )
