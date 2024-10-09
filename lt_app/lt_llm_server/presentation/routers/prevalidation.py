from core.entities.ConceptMap import ConceptMapMetadata
from fastapi import APIRouter, Request
from application.providers.chains.prevalidation import get_prevalidation_chain

prevalidation_router = APIRouter()

@prevalidation_router.get("/test", tags=["Test"])
async def test():
    return { "message": "OK" }

@prevalidation_router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: ConceptMapMetadata, request: Request):
    user_id = request.state.user["id"]
    model = request.headers.get("GenAIModel")
    return await get_prevalidation_chain(model, user_id).ainvoke({"input": input.model_dump_json()})