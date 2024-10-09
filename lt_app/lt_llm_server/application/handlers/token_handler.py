import uuid
import logging
from uuid import UUID
from dotenv import load_dotenv
from typing import Any, Callable, List, Optional
from langchain_core.outputs import LLMResult
from langchain_core.callbacks import AsyncCallbackHandler
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

load_dotenv()

async def token_handler(response: LLMResult, user_id: str) -> None:
    
    pool_provider = AsyncConnectionPoolProvider()

    # write model usage to the database
    meta_data_id = str(uuid.uuid4())
    response_metadata = response.generations[0][0].model_dump()["message"]["response_metadata"]
    model_name = response_metadata["model_name"]
    token_usage = response_metadata["token_usage"]
    system_fingerptint = response_metadata["system_fingerprint"]
    output_tokens = int(token_usage["completion_tokens"])
    input_tokens = int(token_usage["prompt_tokens"])
    run_id = response.generations[0][0].model_dump()["message"]["id"]
    
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                await cur.execute(
                    "INSERT INTO \"AuditLog\" VALUES (%s, %s, %s, %s, %s, %s, %s)", 
                    (meta_data_id, user_id, input_tokens, run_id, model_name, output_tokens, system_fingerptint)
                )
        except Exception as e:
            await conn.rollback()
            logging.error(f"An error occurred: {e}")

class TokenUsageHandler(AsyncCallbackHandler):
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