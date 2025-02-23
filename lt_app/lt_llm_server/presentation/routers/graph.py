#pylint: disable=line-too-long
"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
import logging
from typing import Any, List
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from application.dtos.request.subgraph import SubGraphDTO
from application.repositories.graph_repository import GraphRepository

graph_router = APIRouter()

@graph_router.get("/graph/{cmap_id}", tags=["Graph Data"])
async def get_graph_data_by_id(
    cmap_id: str,
    graph_repo: GraphRepository = Depends(GraphRepository)) -> SubGraphDTO:
    """
    Gets graph data by cmap ID.
    """
    try:
        graph_data = await graph_repo.get_sub_graph(cmap_id)
        return graph_data
    except Exception as e:
        logging.error("An error occurred: %s", e)
        return JSONResponse({ "message": "An error occurred while fetching graph data."}, status_code=500)

@graph_router.post("/graph", tags=["Graph Data"])
async def save_graph_chunk(
    payload: SubGraphDTO,
    graph_repo: GraphRepository = Depends(GraphRepository)):
    """
    Saves graph data.
    """
    try:
        await graph_repo.save_sub_graph(payload)
        return JSONResponse({
            "message": "Graph data saved successfully."
        })
    except Exception as e:
        logging.error("An error occurred: %s", e)
        return JSONResponse({ "message": "An error occurred while saving graph data."}, status_code=500)
