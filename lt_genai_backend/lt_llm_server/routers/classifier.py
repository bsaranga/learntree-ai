from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Request, BackgroundTasks
from chains.classifier import get_namer_chain

classification_router = APIRouter()

class ConceptMapMetadata(BaseModel):
    seedTopics: List[str]
    prompt: str

def bg_callback():
    print("Background task finished")

@classification_router.post("/nameit", tags=["Namer"])
async def nameit(input: ConceptMapMetadata, request: Request, background_tasks: BackgroundTasks):
    user_id = request.state.user["id"]
    model = request.headers.get("GenAIModel")
    background_tasks.add_task(bg_callback)
    return await get_namer_chain(model, user_id).ainvoke({"input": input.model_dump_json()})