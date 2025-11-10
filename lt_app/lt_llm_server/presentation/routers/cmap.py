from typing import Any
from typing_extensions import Annotated
from baml_py import Collector
from fastapi import APIRouter, Depends, Header, Request

from application.dtos.cmap import CmapInitDTO, PromptDTO
from application.factories.client_registry import get_client_registry
from application.repositories.audit_log_repository import AuditLogRepository
from application.repositories.concept_map_metadata_repository import ConceptMapMetadataRepository
from core.entities.conceptmapmetadata import ConceptMapMetadata
from presentation.utils.headers import CommonHeaders
from baml_client.async_client import b


collector = Collector(name="cmap_metadata_collector")
cmap_router = APIRouter(prefix="/cmap", tags=["Concept Map"])

@cmap_router.post("/init", tags=["Concept Map Initialization"])
async def initialize_concept_map(
    payload: PromptDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository),
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)) -> CmapInitDTO | Any:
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
            return CmapInitDTO(valid=False, reason=prevalidation_result.reason)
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