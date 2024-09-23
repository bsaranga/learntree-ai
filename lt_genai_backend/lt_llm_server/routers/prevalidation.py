from typing import List
from fastapi import APIRouter, Request
from pydantic import BaseModel
from chains.prevalidation import get_prevalidation_chain

router = APIRouter()

class GraphGenerationModel(BaseModel):
    seedTopics: List[str]
    prompt: str
    documents: List[str] | None = None
    webPages: List[str] | None = None

@router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: GraphGenerationModel, request: Request):
    user_id = request.state.user["id"]
    return await get_prevalidation_chain("gpt-4o-mini", user_id).ainvoke({"input": input.model_dump_json()})