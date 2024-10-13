from typing import Annotated
from core.entities.ConceptMap import ConceptMapMetadata
from fastapi import APIRouter, Header, Request
from application.providers.chains.prevalidation import get_prevalidation_chain
from presentation.utils.headers import CommonHeaders

prevalidation_router = APIRouter()

@prevalidation_router.get("/test", tags=["Test"])
async def test():
    return { "message": "OK" }

@prevalidation_router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: ConceptMapMetadata, headers: Annotated[CommonHeaders, Header()], request: Request):
    print(headers.GenAIModel)
    user_id = request.state.user["id"]
    model = request.headers.get("GenAIModel")
    return await get_prevalidation_chain(model, user_id).ainvoke({"input": input.model_dump_json()})