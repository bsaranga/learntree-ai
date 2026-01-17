"""
Concept maps router for creating concept maps with AI-generated metadata.
"""
from typing import AsyncGenerator, Callable, Awaitable

from baml_py import Collector
from fastapi import APIRouter, BackgroundTasks, Depends
from fastapi.responses import StreamingResponse

from app.core.dependencies import (
    get_concept_map_service,
    get_llm_audit_log_service,
    get_system_models_service,
    get_request_context,
    get_ws_service,
    RequestContext,
)
from app.services.system_models_service import SystemModelsService
from app.services.models.conceptmap import ConceptMapRequest, ConceptMapResponse
from app.services.models.subgraph import ConceptNode, PeekEdgeRequest
from app.services.concept_map_service import ConceptMapService
from app.services.llm_audit_log_service import LLMAuditLogService
from app.services.websocket_service import WebSocketService

router = APIRouter()


async def stream_with_audit_logging(
    generator: AsyncGenerator[str, None],
    audit_callback: Callable[[], Awaitable[None]],
) -> AsyncGenerator[str, None]:
    """
    Wraps a streaming generator to log LLM usage after streaming completes.

    Args:
        generator: The async generator that yields streamed content
        audit_callback: Async callback to execute after streaming completes

    Yields:
        Content from the wrapped generator
    """
    try:
        async for chunk in generator:
            yield chunk
    finally:
        # Log usage after streaming completes (success or error)
        await audit_callback()


@router.post("/create", response_model=ConceptMapResponse)
async def create_concept_map(
    request: ConceptMapRequest,
    background_tasks: BackgroundTasks,
    request_ctx: RequestContext = Depends(get_request_context),
    concept_map_service: ConceptMapService = Depends(get_concept_map_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
) -> ConceptMapResponse:
    """
    Create a new concept map with AI-generated metadata.

    Extracts:
    - A title for the concept map based on the user prompt
    - Field/discipline tags for categorization

    Stores the concept map in the database and returns the created record.
    """
    metadata, usage = await concept_map_service.extract_metadata(request.user_prompt)

    input_tokens = usage.input_tokens or 0
    output_tokens = usage.output_tokens or 0

    background_tasks.add_task(
        audit_service.llm_audit_log,
        model_name=system_models.get_concept_map_metadata_model(),
        input_tokens=input_tokens,
        output_tokens=output_tokens,
    )

    concept_map = await concept_map_service.create_concept_map(
        concept_map_id=request.concept_map_id,
        user_id=request_ctx.user_id,
        user_prompt=request.user_prompt,
        metadata=metadata,
    )

    return ConceptMapResponse(
        id=concept_map.Id,
        name=concept_map.Name,
        user_prompt=request.user_prompt,
        field_tags=metadata.field_tags,
    )


@router.get("/initialize/{concept_map_id}")
async def initialize_concept_map(
    concept_map_id: str,
    background_tasks: BackgroundTasks,
    request_ctx: RequestContext = Depends(get_request_context),
    concept_map_service: ConceptMapService = Depends(get_concept_map_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
) -> StreamingResponse:
    """
    Initialize a concept map by streaming fully formed strings.

    Returns an HTTP stream of strings for the given concept map.
    """
    collector = Collector("initialize_subgraph_collector")

    async def log_usage() -> None:
        usage = collector.usage
        input_tokens = usage.input_tokens or 0
        output_tokens = usage.output_tokens or 0
        await audit_service.llm_audit_log(
            model_name=system_models.get_concept_map_operations_model(),
            input_tokens=input_tokens,
            output_tokens=output_tokens,
        )

    generator = concept_map_service.initialize_concept_map(
        request_ctx.user_id, concept_map_id, background_tasks, collector
    )

    return StreamingResponse(
        stream_with_audit_logging(generator, log_usage)
    )


@router.post("/expand/{concept_map_id}")
async def expand_concept(
    concept_map_id: str,
    concept_node: ConceptNode,
    background_tasks: BackgroundTasks,
    request_ctx: RequestContext = Depends(get_request_context),
    concept_map_service: ConceptMapService = Depends(get_concept_map_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
    ws_service: WebSocketService = Depends(get_ws_service),
) -> StreamingResponse:
    """
    Expand a concept node by generating sub-concepts.

    Streams new nodes and edges as SubGraphChunks, where each new node
    is connected to the original concept via a directed edge.
    """
    collector = Collector("expand_node_collector")

    async def log_usage() -> None:
        usage = collector.usage
        input_tokens = usage.input_tokens or 0
        output_tokens = usage.output_tokens or 0
        await audit_service.llm_audit_log(
            model_name=system_models.get_concept_map_operations_model(),
            input_tokens=input_tokens,
            output_tokens=output_tokens,
        )

    generator = concept_map_service.expand_concept(
        request_ctx.user_id, concept_map_id, concept_node, background_tasks, collector, ws_service
    )

    return StreamingResponse(
        stream_with_audit_logging(generator, log_usage)
    )


@router.post("/peek/{concept_map_id}")
async def peek_concept(
    concept_map_id: str,
    concept_node: ConceptNode,
    request_ctx: RequestContext = Depends(get_request_context),
    concept_map_service: ConceptMapService = Depends(get_concept_map_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
) -> StreamingResponse:
    """
    Peek at a concept node by streaming a brief explanation.

    Returns a streamed text response with a 1-2 sentence explanation
    of the concept's meaning and significance.
    """
    collector = Collector("peek_node_collector")

    async def log_usage() -> None:
        usage = collector.usage
        input_tokens = usage.input_tokens or 0
        output_tokens = usage.output_tokens or 0
        await audit_service.llm_audit_log(
            model_name=system_models.get_concept_map_operations_model(),
            input_tokens=input_tokens,
            output_tokens=output_tokens,
        )

    generator = concept_map_service.peek_concept(
        request_ctx.user_id, concept_map_id, concept_node, collector
    )

    return StreamingResponse(
        stream_with_audit_logging(generator, log_usage),
        media_type="text/plain",
    )


@router.post("/peek-edge/{concept_map_id}")
async def peek_edge(
    concept_map_id: str,
    request: PeekEdgeRequest,
    request_ctx: RequestContext = Depends(get_request_context),
    concept_map_service: ConceptMapService = Depends(get_concept_map_service),
    audit_service: LLMAuditLogService = Depends(get_llm_audit_log_service),
    system_models: SystemModelsService = Depends(get_system_models_service),
) -> StreamingResponse:
    """
    Peek at an edge by streaming a brief explanation of the relationship.

    Returns a streamed text response with a 2-3 sentence explanation
    of how the source and target concepts are related.
    """
    collector = Collector("peek_edge_collector")

    async def log_usage() -> None:
        usage = collector.usage
        input_tokens = usage.input_tokens or 0
        output_tokens = usage.output_tokens or 0
        await audit_service.llm_audit_log(
            model_name=system_models.get_concept_map_operations_model(),
            input_tokens=input_tokens,
            output_tokens=output_tokens,
        )

    generator = concept_map_service.peek_edge(
        request_ctx.user_id,
        concept_map_id,
        request.source_concept,
        request.target_concept,
        collector,
    )

    return StreamingResponse(
        stream_with_audit_logging(generator, log_usage),
        media_type="text/plain",
    )
