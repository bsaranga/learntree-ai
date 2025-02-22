#pylint: disable=line-too-long
#pylint: disable=broad-exception-caught
"""
All the routes related to Concept Map Metadata are defined here.
"""
import json

from typing import Annotated, List

from fastapi import APIRouter, Depends, Header, Request, status
from fastapi.responses import JSONResponse, StreamingResponse
from langchain_core.runnables import RunnableParallel
from application.dtos.request.cmapcreate import CmapCreate
from application.dtos.request.expandnode import ExpandNodeDTO
from application.dtos.request.prompt import Prompt
from application.dtos.response.cmapinit import CmapInit
from application.dtos.response.cmapmetadata import CmapMetadata
from application.providers.chains.graph import create_level1_cmap, expand_given_node
from application.providers.chains.classifier import get_namer_chain, get_descriptor_chain
from application.providers.chains.prevalidation import get_intentvalidaton_chain
from application.repositories.audit_log_repository import AuditLogRepository
from application.repositories.concept_map_metadata_repository import ConceptMapMetadataRepository
from core.entities.auditlog import AuditLog
from core.entities.conceptmapmetadata import ConceptMapMetadata
from infrastructure.redis.redis_manager import RedisManager


from presentation.utils.headers import CommonHeaders

conceptmapmetadata_router = APIRouter()

async def initialize_cmap_key(cmap_id: str):
    """
    Initialize cache key
    """
    await RedisManager.get_client().set(cmap_id, 0, ex=120)

@conceptmapmetadata_router.post("/cmap/initialize", tags=["Concept Map Initialization"])
async def initialize_concept_map(
    prompt: Prompt,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> CmapInit:
    """
    Validate and initialize a Concept Map.
    """
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        validation_state = await get_intentvalidaton_chain(model, user_id).ainvoke({"intent": prompt.prompt})

        if not validation_state["valid"]:
            return CmapInit(valid=False, reason=validation_state["reason"])
        else:
            parallel_chain = RunnableParallel(
                namer=get_namer_chain(model, user_id),
                descriptor=get_descriptor_chain(model, user_id)
            )
            result = await parallel_chain.ainvoke({"input": prompt.prompt})
            classification = {**result["namer"], **result["descriptor"]}
            cmapname = classification["concept_map_name"]
            cmapfield = classification["concept_map_field"]
            cmapdescription = classification["concept_map_description"]

            conceptmapmetadata = ConceptMapMetadata(
                prompt=prompt.prompt,
                name=cmapname,
                field=cmapfield,
                description=cmapdescription
            )

            await cmap_repo.save_conceptmapmetadata_for_user(user_id, conceptmapmetadata)

        return CmapInit(valid=True, cmap_id=conceptmapmetadata.entity_id)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.post("/cmap/init", tags=["Concept Map Creation"])
async def create_concept_map(
    payload: CmapCreate,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """
    Create a new Concept Map.
    """
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel

        async def streamer():
            async for event in create_level1_cmap(model, user_id).astream_events({
            "field_of_study": payload.field,
            "name_of_concept_map": payload.name,
            "guiding_prompt": payload.prompt,
            "num": payload.init_num
            }, version='v2'):
                if event["event"] == "on_chain_stream":
                    yield json.dumps({
                        "content": event["data"]["chunk"].content
                    }) + "\n"
                if event["event"] == "on_chat_model_end":
                    usage_metadata = event["data"]["output"].usage_metadata
                    auditlog = AuditLog(usage_metadata["input_tokens"], event["run_id"], model, usage_metadata["output_tokens"], "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)

        return StreamingResponse(streamer())
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.post("/cmap/node/expand", tags=["Concept Map Expansion"])
async def expand_node(
    payload: ExpandNodeDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """Expand a node in a Concept Map."""
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel

        async def streamer():
            async for event in expand_given_node(model, user_id).astream_events({
                "field_of_study": payload.metadata.field,
                "cmap_name": payload.metadata.title,
                "node_name": payload.selected_node,
                "num": payload.num_sub_concepts
            }, version='v2'):
                if event["event"] == "on_chain_stream":
                    yield json.dumps({
                        "content": event["data"]["chunk"].content
                    }) + "\n"
                if event["event"] == "on_chat_model_end":
                    usage_metadata = event["data"]["output"].usage_metadata
                    auditlog = AuditLog(usage_metadata["input_tokens"], event["run_id"], model, usage_metadata["output_tokens"], "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)

        return StreamingResponse(streamer())
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata", tags=["Concept Map Metadata"])
async def get(
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> List[CmapMetadata]:
    """
    Get all Concept Map Metadata.
    """
    try:
        user_id = request.state.user["id"]

        cmaps = await cmap_repo.get_conceptmapmetadata_by_user(user_id)

        cmaps_dto = [CmapMetadata(
            id=cmap.entity_id,
            name=cmap.name,
            field=cmap.field,
            prompt=cmap.prompt,
            description=cmap.description,
            created_at=cmap.created_at.strftime("%Y-%m-%dT%H:%M:%S.%fZ")  # ISO 8601 format
        ) for cmap in cmaps]

        return cmaps_dto

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata/{cmap_id}", tags=["Concept Map Metadata"])
async def get_conceptmap_metadata_by_id(
    cmap_id: str,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> CmapMetadata:
    """
    Get a Concept Map Metadata by its ID.
    """
    try:
        cmap = await cmap_repo.get_conceptmapmetadata_by_id(cmap_id)

        if cmap is not None:
            cmap_dto = CmapMetadata(
                id=cmap.entity_id,
                name=cmap.name,
                field=cmap.field,
                prompt=cmap.prompt,
                description=cmap.description,
                created_at=cmap.created_at.strftime("%Y-%m-%dT%H:%M:%S.%fZ")  # ISO 8601 format
            )

            return cmap_dto
        else:
            return JSONResponse(content={"error": "Concept Map Metadata not found"}, status_code=404)

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.patch("/cmapmetadata/markasinit/{cmap_id}", tags=["Concept Map Mark As Initialized"])
async def mark_as_initialized(cmap_id: str,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    """Mark a Concept Map as initialized."""
    try:
        await cmap_repo.set_concept_map_initialized(cmap_id)
        return JSONResponse(content={"initialized": True }, status_code=200)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata/isinit/{cmap_id}", tags=["Is Initialized?"])
async def is_initialized(
    cmap_id: str,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    """Check if a Concept Map is initialized."""
    try:
        cmap_initialized = await cmap_repo.is_concept_map_initialized(cmap_id)
        return JSONResponse(content={"initialized": cmap_initialized }, status_code=200)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.delete("/cmapmetadata/{cmap_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Concept Map Metadata"])
async def delete_conceptmap_metadata_by_id(
    cmap_id: str,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    """
    Delete a Concept Map Metadata by its ID.
    """
    try:
        await cmap_repo.remove_conceptmapmetadata_by_id(cmap_id)
        return None
    except RuntimeError as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata/pagination/lookup", tags=["Concept Map Metadata"])
async def get_number_of_concept_maps(
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    """
    Get the number of Concept Maps.
    """
    try:
        user_id = request.state.user["id"]
        num = await cmap_repo.get_number_of_concept_maps(user_id)
        return JSONResponse(content={"total_concept_maps": num, "items_per_page": 9}, status_code=200)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
