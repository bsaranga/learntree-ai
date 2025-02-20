#pylint: disable=line-too-long
"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
import json
import logging
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from core.entities.graph import Graph
from application.dtos.request.graph import GraphDTO
from application.repositories.graph_repository import GraphRepository

graph_router = APIRouter()

@graph_router.get("/graph/{cmap_id}", tags=["Graph Data"])
async def get_graph_data_by_id(
    cmap_id: str,
    graph_repo: GraphRepository = Depends(GraphRepository)):
    """
    Gets graph data by cmap ID.
    """
    graph_data = await graph_repo.get_graph_by_cmapid(cmap_id)
    return JSONResponse({
        "nodes": [{
            "id": node.entity_id,
            "name": node.name,
            "data": node.data,
            "cmap_id": node.cmap_id
        } for node in graph_data['nodes']],
        "edges": [{
            "id": edge.entity_id,
            "cmap_id": edge.cmap_id,
            "from": edge.from_node,
            "to": edge.to_node,
            "data": edge.data
        } for edge in graph_data['edges']]
    })

@graph_router.post("/graph", tags=["Graph Data"])
async def save_graph_data(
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
