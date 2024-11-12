"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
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
