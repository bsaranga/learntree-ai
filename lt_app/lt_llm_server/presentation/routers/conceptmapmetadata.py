#pylint: disable=line-too-long
"""
All the routes related to Concept Map Metadata are defined here.
"""
import asyncio
from typing import Annotated, List
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from langchain_core.runnables import RunnableParallel
from application.dtos.conceptmapmetadata import ConceptMapMetadataRequestDTO, ConceptMapMetadataResponseDTO
from application.providers.chains.classifier import get_namer_chain, get_descriptor_chain
from application.repositories.concept_map_metadata_repository import ConceptMapMetadataRepository
from application.services.memcache_service import MemCacheService
from core.entities.conceptmapmetadata import ConceptMapMetadata
from presentation.utils.headers import CommonHeaders
from fastapi.background import BackgroundTasks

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

@conceptmapmetadata_router.get("/cmapmetadata/{cmap_id}/progress", tags=["Concept Map Metadata"])
async def get_conceptmap_metadata_progress_by_id(cmap_id: str) -> StreamingResponse:
    """
    Get a Concept Map Metadata by its ID.
    """
    try:
        if not MemCacheService.has_cmap_progress(cmap_id):
            return JSONResponse(content={"error": "No progress to report"}, status_code=400)
        
        # Poll for progress and stream it back to the client
        async def progress_streamer(cmap_id: str):
            progress = 0
            while progress < 100:
                await asyncio.sleep(0.25)
                progress = MemCacheService.get_cmap_progress(cmap_id)
                if progress is None:
                    progress = 0
                    break
                yield f"{{\"progress\": \"{progress}\"}}\n"

        return StreamingResponse(progress_streamer(cmap_id), media_type="application/json")

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/test/cmapmetadata", tags=["Concept Map Metadata"])
async def test_get_conceptmap_metadata():
    """
    Test endpoint to get all Concept Map Metadata.
    """
    return JSONResponse(content={"message": "Test endpoint to get all Concept Map Metadata"}, status_code=200)

@conceptmapmetadata_router.get("/cmapmetadata/{cmap_id}/trigger", tags=["Concept Map Metadata"])
async def trigger_conceptmap_assembly(cmap_id: str, background_tasks: BackgroundTasks):
    """
    Trigger the assembly of a Concept Map Metadata.
    """
    try:
        async def update_progress(cmap_id: str):
            progress = 0

            while progress <= 100:
                await asyncio.sleep(1)
                progress += 10  # Simulate progress increment
                MemCacheService.set_cmap_progress(cmap_id, progress)

            MemCacheService.remove_cmap_progress(cmap_id)

        if not MemCacheService.has_cmap_progress(cmap_id):
            MemCacheService.set_cmap_progress(cmap_id, 0)
            background_tasks.add_task(update_progress, cmap_id)
            return JSONResponse(content={"message": "Concept Map assembly triggered in background"}, status_code=200)
        else:
            return JSONResponse(content={"error": "Concept Map assembly already in progress"}, status_code=400)

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
