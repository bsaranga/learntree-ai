from typing import Annotated
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse
from application.dtos.conceptmapmetadata import ConceptMapMetadataRequestDTO
from application.providers.chains.classifier import get_namer_chain, get_descriptor_chain
from langchain_core.runnables import RunnableParallel

from application.repositories.ConceptmapMetadataRepository import ConceptMapMetadataRepository
from core.entities.conceptmapmetadata import ConceptMapMetadata
from core.interfaces.repositories.IConceptMapMetadataRepository import IConceptMapMetadataRepository
from presentation.utils.headers import CommonHeaders

conceptmapmetadata_router = APIRouter()

@conceptmapmetadata_router.post("/cmapmetadata", tags=["Concept Map Metadata"])
async def create(input: ConceptMapMetadataRequestDTO, headers: Annotated[CommonHeaders, Header()], 
        request: Request, cmap_repo: IConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    
    try:
        user_id = request.state.user["id"]
        
        model = headers.GenAIModel
        
        parallel_chain = RunnableParallel(namer=get_namer_chain(model, user_id), descriptor=get_descriptor_chain(model, user_id))
        
        result = await parallel_chain.ainvoke({"input": input.model_dump_json()})
        
        classification = {**result["namer"], **result["descriptor"]}
        
        cmapname, cmapfield, cmapdescription = classification["concept_map_name"], classification["concept_map_field"], classification["concept_map_description"]
        
        conceptmapmetadata = ConceptMapMetadata(
            seed_topics=input.seedTopics, 
            prompt=input.prompt, 
            name=cmapname,
            field=cmapfield,
            description=cmapdescription
        )

        await cmap_repo.save_conceptmapmetadata_for_user(user_id, conceptmapmetadata)
        return JSONResponse({ "id": conceptmapmetadata.id }, status_code=201)
    
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@conceptmapmetadata_router.get("/cmapmetadata", tags=["Concept Map Metadata"])
async def get(request: Request, cmap_repo: IConceptMapMetadataRepository = Depends(ConceptMapMetadataRepository)):
    
    try:
        user_id = request.state.user["id"]

        cmaps = await cmap_repo.get_conceptmapmetadata_by_user(user_id)

        return cmaps
    
    except Exception as e:
        
        return JSONResponse(content={"error": str(e)}, status_code=500)