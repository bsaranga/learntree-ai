from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Request
from chains.classifier import get_namer_chain

classification_router = APIRouter()

class ConceptMapMetadata(BaseModel):
    seedTopics: List[str]
    prompt: str

@classification_router.post("/nameit", tags=["Namer"])
async def nameit(input: ConceptMapMetadata, request: Request):
    user_id = request.state.user["id"]
    model = request.headers.get("GenAIModel")
    return await get_namer_chain(model, user_id).ainvoke({"input": input.model_dump_json()})