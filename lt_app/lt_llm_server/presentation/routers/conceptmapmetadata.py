#pylint: disable=line-too-long
#pylint: disable=broad-exception-caught
"""
All the routes related to Concept Map Metadata are defined here.
"""
from typing import Annotated, Any, List

from fastapi import APIRouter, Depends, Header, Request, status
from fastapi.responses import JSONResponse
from application.repositories.audit_log_repository import AuditLogRepository
from baml_client.async_client import b
from application.dtos.request.prompt import Prompt
from application.dtos.response.cmapinit import CmapInit
from application.dtos.response.cmapmetadata import CmapMetadata
from application.factories.client_registry import get_client_registry
from application.repositories.concept_map_metadata_repository import ConceptMapMetadataRepository
from core.entities.auditlog import AuditLog
from core.entities.conceptmapmetadata import ConceptMapMetadata
from presentation.utils.headers import CommonHeaders
from baml_py import Collector
collector = Collector(name="cmap_metadata_collector")

conceptmapmetadata_router = APIRouter()

# Test endpoint to return "Hello World" in JSON format
@conceptmapmetadata_router.get("/cmapmetadata/test", response_class=JSONResponse)
async def test_endpoint():
    return {"message": "Hello World"}

@conceptmapmetadata_router.post("/cmapmetadata/init", tags=["Concept Map Initialization"])
async def initialize_concept_map(
    payload: Prompt,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository),
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)) -> CmapInit | Any:
    """
    Validate and initialize a Concept Map.
    """
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        cr = get_client_registry(model)
        
        prevalidation_result = await b.Prevalidate(payload.prompt, baml_options={
            "client_registry": cr,
            "collector": collector,
        })

        if not prevalidation_result.valid:
            return CmapInit(valid=False, reason=prevalidation_result.reason)
        else:
            cmap_metadata = await b.ExtractConceptMapMetadata(payload.prompt, baml_options={
                "client_registry": cr,
                "collector": collector,
            })

            conceptmapmetadata = ConceptMapMetadata(
                prompt=payload.prompt,
                name=cmap_metadata.main_topic,
                field=cmap_metadata.field_of_study,
                description=cmap_metadata.description,
            )

            await cmap_repo.save_conceptmapmetadata_for_user(user_id, conceptmapmetadata)
            
        if collector is not None:
                input_tokens = collector.usage.input_tokens
                output_tokens = collector.usage.output_tokens
                if input_tokens is None or output_tokens is None:
                    raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
                else:
                    auditlog = AuditLog(input_tokens, "/cmapmetadata/init", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)

        return CmapInit(valid=True, cmap_id=conceptmapmetadata.entity_id)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata", tags=["Concept Map Metadata"])
async def get(
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> List[CmapMetadata] | Any:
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
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> CmapMetadata | Any:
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
