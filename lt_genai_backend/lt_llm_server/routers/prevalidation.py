import logging
from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Request
from chains.prevalidation import get_prevalidation_chain
from db.connection_provider import AsyncConnectionPoolProvider

router = APIRouter()

class GraphGenerationModel(BaseModel):
    seedTopics: List[str]
    prompt: str
    documents: List[str] | None = None
    webPages: List[str] | None = None

async def checkModelAvailability(model_name: str) -> bool:
    pool_provider = AsyncConnectionPoolProvider._instance
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                model_avail = await cur.execute("select exists ( select 1 as does_exist from public.\"ModelPricing\" where model = %s )", (model_name,))
                res = await model_avail.fetchone()
                return bool(res[0])
        except Exception as e:
            await conn.rollback()
            logging.error(f"An error occurred: {e}")

@router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: GraphGenerationModel, request: Request):
    user_id = request.state.user["id"]
    model = request.headers.get("GenAIModel")
    
    is_model_supported = await checkModelAvailability(model)
    
    if (not is_model_supported):
        return { "validation_state": False, "message": "Model not supported" }
    
    return await get_prevalidation_chain("gpt-4o-mini", user_id).ainvoke({"input": input.model_dump_json()})