from uuid import UUID
from typing import Any, List, Optional
from langchain_core.outputs import LLMResult
from utils.background import execute_background
from langchain_core.callbacks import AsyncCallbackHandler

class TokenUsage(AsyncCallbackHandler):
    def __init__(self, token_usage_handler):
        self.token_usage_handler = token_usage_handler

    async def on_llm_end(
        self,
        response: LLMResult,
        *,
        run_id: UUID,
        parent_run_id: Optional[UUID] = None,
        tags: Optional[List[str]] = None,
        **kwargs: Any,
    ) -> None:
        execute_background(self.token_usage_handler, response)