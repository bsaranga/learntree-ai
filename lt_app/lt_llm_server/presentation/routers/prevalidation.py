"""
This module contains the prevalidation endpoint.
"""
from typing import Annotated
from fastapi import APIRouter, Header, Request
from application.dtos.conceptmapmetadata import ConceptMapMetadataRequestDTO
from application.dtos.prevalidation import IntentDTO
from application.providers.chains.prevalidation import get_intentvalidaton_chain, get_prevalidation_chain
from presentation.utils.headers import CommonHeaders

prevalidation_router = APIRouter()

@prevalidation_router.post("/prevalidation", tags=["Pre Validation"])
async def prevalidate(
    cmapdto: ConceptMapMetadataRequestDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request):
    """
    Prevalidate the input model.
    """
    user_id = request.state.user["id"]
    model = headers.GenAIModel
    return await get_prevalidation_chain(
        model, user_id).ainvoke({"input": cmapdto.model_dump_json()})

@prevalidation_router.post("/prevalidation/intent", tags=["Intent Validation"])
async def intent_validate(
    body: IntentDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request):
    """
    Validate the intent of the input model.
    """
    user_id = request.state.user["id"]
    model = headers.GenAIModel
    return await get_intentvalidaton_chain(model, user_id).ainvoke({"intent": body.intent})
