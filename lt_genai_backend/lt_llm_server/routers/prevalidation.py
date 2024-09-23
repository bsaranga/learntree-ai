from typing import List
from fastapi import APIRouter, Request
from pydantic import BaseModel
from chains.prevalidation import prevalidation_chain

router = APIRouter()

class GraphGenerationModel(BaseModel):
    seedTopics: List[str]
    prompt: str
    documents: List[str] | None = None
    webPages: List[str] | None = None

@router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: GraphGenerationModel, request: Request):
    return await prevalidation_chain.ainvoke({"input": input.model_dump_json()})