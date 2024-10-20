"""
This module contains the FastAPI router for the classification endpoints.
"""
from typing import Annotated
from fastapi import APIRouter, Header, Request
from langchain_core.runnables import RunnableParallel
from application.dtos.conceptmapmetadata import ConceptMapMetadataRequestDTO
from application.providers.chains.classifier import get_namer_chain, get_descriptor_chain

from presentation.utils.headers import CommonHeaders

classification_router = APIRouter()

@classification_router.post("/classify", tags=["Namer"])
async def classify(
        cmapmetadto: ConceptMapMetadataRequestDTO,
        headers: Annotated[CommonHeaders, Header()],
        request: Request):
    """
    Classify a concept map metadata.
    """
    user_id = request.state.user["id"]
    model = headers.GenAIModel

    parallel_chain = RunnableParallel(
        namer=get_namer_chain(model, user_id),
        descriptor=get_descriptor_chain(model, user_id)
    )

    result = await parallel_chain.ainvoke({"input": cmapmetadto.model_dump_json()})
    return {**result["namer"], **result["descriptor"]}
