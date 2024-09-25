from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Request
from chains.prevalidation import get_prevalidation_chain

router = APIRouter()

class GraphGenerationModel(BaseModel):
    seedTopics: List[str]
    prompt: str
    documents: List[str] | None = None
    webPages: List[str] | None = None

@router.get("/test", tags=["Test"])
async def test():
    return { "message": "OK" }

@router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: GraphGenerationModel, request: Request):
    user_id = request.state.user["id"]
    model = request.headers.get("GenAIModel")
    
    return await get_prevalidation_chain(model, user_id).ainvoke({"input": input.model_dump_json()})