from uuid import UUID
from typing import Any, Callable, List, Optional
from langchain_core.outputs import LLMResult
from langchain_core.callbacks import AsyncCallbackHandler

class TokenUsage(AsyncCallbackHandler):
    def __init__(self, token_usage_handler: Callable[[LLMResult, str], None], user_id: str):
        self.token_usage_handler = token_usage_handler
        self.user_id = user_id

    async def on_llm_end(
        self,
        response: LLMResult,
        *,
        run_id: UUID,
        parent_run_id: Optional[UUID] = None,
        tags: Optional[List[str]] = None,
        **kwargs: Any,
    ) -> None:
        await self.token_usage_handler(response, self.user_id)