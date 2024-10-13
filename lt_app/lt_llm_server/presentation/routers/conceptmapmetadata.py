from typing import Annotated
from fastapi import APIRouter, Header, Request
from application.dtos.conceptmapmetadata import ConceptMapMetadataDTO
from application.providers.chains.classifier import get_namer_chain, get_descriptor_chain
from langchain_core.runnables import RunnableParallel

from presentation.utils.headers import CommonHeaders

conceptmapmetadata_router = APIRouter()

@conceptmapmetadata_router.post("/cmapmetadata", tags=["Concept Map Metadata"])
async def create(input: ConceptMapMetadataDTO, headers: Annotated[CommonHeaders, Header()], request: Request):
    user_id = request.state.user["id"]
    model = headers.GenAIModel
    parallel_chain = RunnableParallel(namer=get_namer_chain(model, user_id), descriptor=get_descriptor_chain(model, user_id))
    result = await parallel_chain.ainvoke({"input": input.model_dump_json()})
    return {**result["namer"], **result["descriptor"]}