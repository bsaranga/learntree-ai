#pylint: disable=line-too-long
"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
import json
import logging
from typing import Annotated, List
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from application.llm.chains.graph import expand_given_node
from application.dtos.request.expandnode import ExpandNodeDTO
from application.dtos.request.subgraph import Node, SubGraphDTO
from application.repositories.graph_repository import GraphRepository
from application.repositories.audit_log_repository import AuditLogRepository
from presentation.utils.headers import CommonHeaders
from core.entities.auditlog import AuditLog

from typing import List
from baml_client import b
from baml_py import Collector

collector = Collector(name="graph_collector")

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

@graph_router.post("/graph/node/expand", tags=["Node Expansion"])
async def expand_node(
    payload: ExpandNodeDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """Expand a node in a Concept Map."""
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        conceptual_hierarchy = "->".join(payload.concept_hierarchy[:-1])

        async def streamer():
            async for event in expand_given_node(model, user_id).astream_events({
                "field_of_study": payload.metadata.field,
                "cmap_name": payload.metadata.title,
                "node_name": payload.selected_node,
                "num": payload.num_sub_concepts,
                "concept_hierarchy": conceptual_hierarchy,
                "bag_of_concepts": payload.bag_of_concepts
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
    
@graph_router.post("/graph/v2/node/expand", tags=["Node Expansion"])
async def expand_node_v2(
    payload: ExpandNodeDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """Expand a node in a Concept Map."""
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        conceptual_hierarchy = "->".join(payload.concept_hierarchy[:-1])
        bag_of_concepts = "[" + ",".join(payload.bag_of_concepts) + "]"
        
        async def stream_resp(title: str, concept: str, field: str, hierarchy: str, bag: str):
            stream = b.stream.ListSubConcepts(concept=concept, title=title, field=field, concept_hierarchy=hierarchy, bag_of_concepts=bag, baml_options={
                "collector": collector,
            })
            
            base_count = 0
            for item in stream:
                if item.count('⊕') > base_count:
                    yield item.split('⊕')[-2]+"\n"
                    base_count = item.count('⊕')
            
            auditlog = AuditLog(collector.usage.input_tokens, "/graph/node/expand", model, collector.usage.output_tokens, "")
            await auditlog_repo.save_auditlog(user_id, auditlog)
        
        return StreamingResponse(stream_resp(payload.metadata.title, payload.selected_node, payload.metadata.field, conceptual_hierarchy, bag_of_concepts))
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.put("/graph/node/{cmap_id}", tags=["Update Nodes"])
async def update_node(
    cmap_id: str,
    payload: List[Node],
    graph_repo: GraphRepository = Depends(GraphRepository)):
    """Update a node in a Concept Map."""
    try:
        await graph_repo.update_nodes(payload, cmap_id)
        return JSONResponse({"message": "Node(s) updated successfully."})
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
