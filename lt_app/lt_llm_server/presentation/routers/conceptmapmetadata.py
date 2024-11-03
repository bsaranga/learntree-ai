#pylint: disable=line-too-long
"""
All the routes related to Concept Map Metadata are defined here.
"""
import asyncio
from typing import Annotated, List
from celery.result import AsyncResult
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from langchain_core.runnables import RunnableParallel
from application.dtos.conceptmapmetadata import ConceptMapMetadataRequestDTO, ConceptMapMetadataResponseDTO
from application.providers.chains.classifier import get_namer_chain, get_descriptor_chain
from application.repositories.concept_map_metadata_repository import ConceptMapMetadataRepository
from core.entities.conceptmapmetadata import ConceptMapMetadata
from infrastructure.bg_worker.tasks import run_bg_task
from presentation.utils.headers import CommonHeaders

conceptmapmetadata_router = APIRouter()

@conceptmapmetadata_router.post("/cmapmetadata", tags=["Concept Map Metadata"])
async def create(
        cmapmetadto: ConceptMapMetadataRequestDTO,
        headers: Annotated[CommonHeaders, Header()],
        request: Request,
        cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    """
    Create a new Concept Map Metadata.
    """
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        parallel_chain = RunnableParallel(
            namer=get_namer_chain(model, user_id),
            descriptor=get_descriptor_chain(model, user_id)
        )
        result = await parallel_chain.ainvoke({"input": cmapmetadto.model_dump_json()})
        classification = {**result["namer"], **result["descriptor"]}
        cmapname = classification["concept_map_name"]
        cmapfield = classification["concept_map_field"]
        cmapdescription = classification["concept_map_description"]

        conceptmapmetadata = ConceptMapMetadata(
            seed_topics=cmapmetadto.seedTopics,
            prompt=cmapmetadto.prompt,
            name=cmapname,
            field=cmapfield,
            description=cmapdescription
        )

        await cmap_repo.save_conceptmapmetadata_for_user(user_id, conceptmapmetadata)
        return JSONResponse({ "id": conceptmapmetadata.entity_id }, status_code=201)

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata", tags=["Concept Map Metadata"])
async def get(
    request: Request,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> List[ConceptMapMetadataResponseDTO]:
    """
    Get all Concept Map Metadata.
    """
    try:
        user_id = request.state.user["id"]

        cmaps = await cmap_repo.get_conceptmapmetadata_by_user(user_id)

        cmaps_dto = [ConceptMapMetadataResponseDTO(
            id=cmap.entity_id,
            name=cmap.name,
            field=cmap.field,
            seedTopics=cmap.seed_topics,
            prompt=cmap.prompt,
            description=cmap.description
        ) for cmap in cmaps]

        return cmaps_dto

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata/{cmap_id}", tags=["Concept Map Metadata"])
async def get_conceptmap_metadata_by_id(
    cmap_id: str,
    cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> ConceptMapMetadataResponseDTO:
    """
    Get a Concept Map Metadata by its ID.
    """
    try:
        cmap = await cmap_repo.get_conceptmapmetadata_by_id(cmap_id)

        if cmap is not None:
            cmap_dto = ConceptMapMetadataResponseDTO(
                id=cmap.entity_id,
                name=cmap.name,
                field=cmap.field,
                seedTopics=cmap.seed_topics,
                prompt=cmap.prompt,
                description=cmap.description
            )

            return cmap_dto
        else:
            return JSONResponse(content={"error": "Concept Map Metadata not found"}, status_code=404)

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata/{task_id}/progress", tags=["Concept Map Metadata"])
async def get_conceptmap_metadata_progress_by_id(task_id: str, cmap_repo: ConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)) -> StreamingResponse:
    """
    Get a Concept Map Metadata by its ID.
    """
    try:
        initialized = await cmap_repo.is_concept_map_initialized(task_id)

        if initialized:
            return JSONResponse(content={"progress": "100"}, status_code=200)

        async def progress_streamer(task_id: str):
            progress = 0
            while progress < 100:
                await asyncio.sleep(0.25)
                result = AsyncResult(id=task_id)
                if AsyncResult(id=task_id).info is not None:
                    progress = int(AsyncResult(id=task_id).info.get("progress", 0))
                    yield f"{{\"progress\": \"{progress}\"}}\n"
                else:
                    yield f"{{\"progress\": \"{0}\", \"message\": \"task_not_started\"}}\n"
                    break

        return StreamingResponse(progress_streamer(task_id), media_type="application/json")

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata/{cmap_id}/trigger", tags=["Concept Map Metadata"])
async def trigger_conceptmap_assembly(cmap_id: str):
    """
    Trigger the assembly of a Concept Map Metadata.
    """
    try:
        bg_task = run_bg_task.apply_async(args=[cmap_id], task_id=cmap_id)
        return JSONResponse(content={"task_id": f"{bg_task.id}"}, status_code=200)

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
