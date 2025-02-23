#pylint: disable=line-too-long
"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
import json
import logging
from typing import Any, List
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from core.entities.graph import Graph
from application.dtos.request.graph import GraphDTO
from application.repositories.graph_repository import GraphRepository

graph_router = APIRouter()

@graph_router.get("/graph/{cmap_id}", tags=["Graph Data"])
async def get_graph_data_by_id(
    cmap_id: str,
    graph_repo: GraphRepository = Depends(GraphRepository)) -> List[Any]:
    """
    Gets graph data by cmap ID.
    """
    try:
        graph_data = await graph_repo.get_graph_by_cmapid(cmap_id)
        return graph_data
    except Exception as e:
        logging.error("An error occurred: %s", e)
        return JSONResponse({ "message": "An error occurred while fetching graph data."}, status_code=500)

@graph_router.post("/graph", tags=["Graph Data"])
async def save_graph_chunk(
    payload: GraphDTO,
    graph_repo: GraphRepository = Depends(GraphRepository)):
    """
    Saves graph data.
    """
    try:
        graph_entity = Graph(
            chunk_id=payload.chunk_id,
            graph_data=json.loads(payload.graph_data),
            fk_cmap_id=payload.cmap_id,
        )

        await graph_repo.save_graph_chunk(graph_entity)

        return JSONResponse({
            "message": "Graph data saved successfully."
        })
    except Exception as e:
        logging.error("An error occurred: %s", e)
        return JSONResponse({ "message": "An error occurred while saving graph data."}, status_code=500)

@graph_router.put("/graph", tags=["Graph Data"])
async def update_graph_chunk(
    payload: GraphDTO,
    graph_repo: GraphRepository = Depends(GraphRepository)):
    """Updates graph chunk"""
    try:
        graph_entity = Graph(
            chunk_id=payload.chunk_id,
            graph_data=json.loads(payload.graph_data),
            fk_cmap_id=payload.cmap_id,
        )

        await graph_repo.update_graph_chunk(graph_entity)

        return JSONResponse({
            "message": "Graph data updated successfully."
        })
    except Exception as e:
        logging.error("An error occurred: %s", e)
        return JSONResponse({ "message": "An error occurred while updating graph data."}, status_code=500)
