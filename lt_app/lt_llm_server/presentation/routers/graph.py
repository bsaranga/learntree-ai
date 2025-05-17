#pylint: disable=line-too-long
"""
This module contains the Profile router which is responsible 
for handling the profile related requests.
"""
import logging
from typing import Annotated, Any, AsyncGenerator, List
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionChunk
from application.dtos.request.cmapcreate import CmapCreate
from application.dtos.request.document import DocumentDTO
from application.dtos.request.edgepeek import EdgePeekDTO
from application.dtos.request.expandnode import ExpandNodeDTO
from application.dtos.request.nodepeek import NodePeekDTO
from application.dtos.request.subgraph import Edge, Node, SubGraphDTO
from application.factories.client_registry import get_client_registry
from application.repositories.graph_repository import GraphRepository
from application.repositories.audit_log_repository import AuditLogRepository
from baml_client.types import EdgePeekRequestPayload, NodePeekRequestPayload, SeedPayload
from presentation.utils.headers import CommonHeaders
from core.entities.auditlog import AuditLog

from typing import List
from baml_client import b
from baml_py import Collector
from baml_client.async_client import b as ba
import json

collector = Collector(name="graph_collector")

graph_router = APIRouter()

@graph_router.post("/graph/init", tags=["Concept Map Creation"])
async def create_concept_map(
    payload: CmapCreate,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """
    Create a new Concept Map.
    """
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        
        cr = get_client_registry(model)
        
        async def stream_resp():
            stream = ba.stream.InitializeConceptMap(
                name=payload.name, 
                field=payload.field, 
                prompt=payload.prompt, 
                num=10, 
                baml_options={
                    "collector": collector,
            })
            
            base_count = 0
            async for item in stream:
                if item is not None and item.count('⊕') > base_count:
                    yield item.split('⊕')[-2]+"\n"
                    base_count = item.count('⊕')
            
            if collector is not None:
                input_tokens = collector.usage.input_tokens
                output_tokens = collector.usage.output_tokens
                if input_tokens is None or output_tokens is None:
                    raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
                else:
                    auditlog = AuditLog(input_tokens, "/graph/init", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)

        return StreamingResponse(stream_resp())
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.post("/graph/init2", tags=["Concept Map Creation"])
async def create_concept_map_2(
    payload: CmapCreate,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """
    Create a new Concept Map.
    """
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        
        cr = get_client_registry(model)
        
        rewritten_prompt = b.ConcepMapDirector(payload.prompt, baml_options={
            "client_registry": cr,
            "collector": collector,
        })
        
        seed_payload = SeedPayload(name=payload.name, field=payload.field, prompt=rewritten_prompt.prompt)
        
        async def stream_resp():
            stream = ba.stream.SeedConceptMap(
                payload=seed_payload,
                baml_options={
                    "collector": collector,
            })
            
            cache = None
            async for item in stream:
                new_item = item.model_dump_json()
                if cache != new_item:
                    yield new_item + "\n"
                cache = item.model_dump_json()
            
            if collector is not None:
                input_tokens = collector.usage.input_tokens
                output_tokens = collector.usage.output_tokens
                if input_tokens is None or output_tokens is None:
                    raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
                else:
                    auditlog = AuditLog(input_tokens, "/graph/init", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)

        return StreamingResponse(stream_resp())
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.get("/graph/{cmap_id}", tags=["Graph Data"])
async def get_graph_data_by_id(
    cmap_id: str,
    graph_repo: GraphRepository = Depends(GraphRepository)) -> SubGraphDTO | Any:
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
    graph_repo: GraphRepository = Depends(GraphRepository)) -> JSONResponse:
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
        bag_of_concepts = "[" + ",".join(payload.bag_of_concepts) + "]"
        
        async def stream_resp(title: str, concept: str, field: str, hierarchy: str, bag: str):
            stream = b.stream.ListSubConcepts(concept=concept, title=title, field=field, concept_hierarchy=hierarchy, bag_of_concepts=bag, baml_options={
                "collector": collector,
            })
            
            base_count = 0
            for item in stream:
                if item is not None and item.count('⊕') > base_count:
                    yield item.split('⊕')[-2]+"\n"
                    base_count = item.count('⊕')
            
            if collector is not None:
                input_tokens = collector.usage.input_tokens
                output_tokens = collector.usage.output_tokens
                if input_tokens is None or output_tokens is None:
                    raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
                else:
                    auditlog = AuditLog(input_tokens, "/graph/node/expand", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)
        
        return StreamingResponse(stream_resp(payload.metadata.title, payload.selected_node, payload.metadata.field, conceptual_hierarchy, bag_of_concepts))
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.post("/graph/node/peek", tags=["Node Peek"])
async def peek_node(payload: NodePeekDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    
    user_id = request.state.user["id"]
    model = headers.GenAIModel
    cr = get_client_registry(model)
    
    try:
        async def stream_resp(payload: NodePeekDTO) -> AsyncGenerator[str, None]:
            client = AsyncOpenAI()
            request = b.stream_request.NodePeek(NodePeekRequestPayload(topic=payload.topic, field=payload.field, path=payload.path), baml_options={
                "client_registry": cr,
            })
            
            stream = await client.chat.completions.create(**request.body.json())
            
            last_chunk: ChatCompletionChunk | None = None
            async for chunk in stream:
                last_chunk = chunk
                if len(chunk.choices) > 0 and chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
            
            if (last_chunk is not None and last_chunk.usage is not None):
                input_tokens = last_chunk.usage.prompt_tokens
                output_tokens = last_chunk.usage.completion_tokens
                if input_tokens is None or output_tokens is None:
                    raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
                else:
                    auditlog = AuditLog(input_tokens, f"/graph/node/peek", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)
        
        return StreamingResponse(stream_resp(payload))
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.post("/graph/edge/peek", tags=["Edge Peek"])
async def peek_edge(
    payload: EdgePeekDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    
    user_id = request.state.user["id"]
    model = headers.GenAIModel
    cr = get_client_registry(model)
    
    try:
        async def stream_resp(payload: EdgePeekDTO) -> AsyncGenerator[str, None]:
            client = AsyncOpenAI()
            request = b.stream_request.EdgePeek(EdgePeekRequestPayload(
                field=payload.field,
                node_1=payload.node_1,
                node_1_path=payload.node_1_path,
                node_2=payload.node_2,
                node_2_path=payload.node_2_path), baml_options={
                "client_registry": cr,
            })
            
            stream = await client.chat.completions.create(**request.body.json())
            
            last_chunk: ChatCompletionChunk | None = None
            async for chunk in stream:
                last_chunk = chunk
                if len(chunk.choices) > 0 and chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
            
            if (last_chunk is not None and last_chunk.usage is not None):
                input_tokens = last_chunk.usage.prompt_tokens
                output_tokens = last_chunk.usage.completion_tokens
                if input_tokens is None or output_tokens is None:
                    raise ValueError("Input tokens or output tokens are missing in the collector usage data.")
                else:
                    auditlog = AuditLog(input_tokens, f"/graph/edge/peek", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)
        
        return StreamingResponse(stream_resp(payload))
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.put("/graph/node/{cmap_id}", tags=["Update Nodes"])
async def update_node(
    cmap_id: str,
    payload: List[Node],
    graph_repo: GraphRepository = Depends(GraphRepository)) -> JSONResponse:
    """Update a node in a Concept Map."""
    try:
        await graph_repo.update_nodes(payload, cmap_id)
        return JSONResponse({"message": "Node(s) updated successfully."})
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.put("/graph/edge/{cmap_id}", tags=["Update Edges"])
async def update_edge(
    cmap_id: str,
    payload: List[Edge],
    graph_repo: GraphRepository = Depends(GraphRepository)) -> JSONResponse:
    """Update an edge in a Concept Map."""
    try:
        await graph_repo.update_edges(payload, cmap_id)
        return JSONResponse({"message": "Edge(s) updated successfully."})
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@graph_router.post("/graph/{cmap_id}/document", tags=["Document"])
async def create_document(cmap_id: str, payload: List[DocumentDTO], graph_repo: GraphRepository = Depends(GraphRepository)):
    """Create a document for a Concept Map."""
    try:
        for document in payload:
            await graph_repo.create_document(cmap_id, document)
        return JSONResponse({"message": "Document created successfully."})
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
    
@graph_router.get("/graph/{node_id}/document", tags=["Document"])
async def get_document(node_id: str, graph_repo: GraphRepository = Depends(GraphRepository)) -> List[DocumentDTO] | Any:
    """Get a document for a Concept Map."""
    try:
        documents = await graph_repo.get_documents(node_id)
        return documents
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)