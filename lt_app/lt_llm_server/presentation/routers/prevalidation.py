from typing import Annotated
from fastapi import APIRouter, Header, Request
from application.dtos.conceptmapmetadata import ConceptMapMetadataRequestDTO
from application.providers.chains.prevalidation import get_prevalidation_chain
from presentation.utils.headers import CommonHeaders

prevalidation_router = APIRouter()

@prevalidation_router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(input: ConceptMapMetadataRequestDTO, headers: Annotated[CommonHeaders, Header()], request: Request):
    user_id = request.state.user["id"]
    model = headers.GenAIModel
    return await get_prevalidation_chain(model, user_id).ainvoke({"input": input.model_dump_json()})