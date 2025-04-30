#pylint: disable=line-too-long
"""This module contains REST endpoints for LLM inference calls"""
import json
import asyncio
import logging
from typing import Annotated
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, ConfigDict
from application.dtos.request.explainnode import ExplainNodeDTO
from application.llm.chains.inference import explain_selected_topic, generate_search_query
from application.repositories.audit_log_repository import AuditLogRepository
from application.services.search_service import get_web_grounding_context
from core.entities.auditlog import AuditLog
from presentation.utils.headers import CommonHeaders

inference_router = APIRouter()

@inference_router.post("/inf/exp", tags=["Inference"])
async def generate_explanation(
    payload: ExplainNodeDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """Generates an explanation for a given topic"""

    user_id = request.state.user["id"]
    model = headers.GenAIModel

    search_query = await generate_search_query('gpt-4o-mini', user_id).ainvoke({
        "field_of_study": payload.field,
        "topic": payload.topic,
        "main_topic": payload.main_topic,
    })
    
    related_concepts_search_query = ", ".join(payload.concept_hierarchy[:-1])

    context, citation_map, infobox = await get_web_grounding_context(search_query.content)
    
    if related_concepts_search_query != "":
        await asyncio.sleep(1) # to avoid rate limiting
        related_context, related_citation_map, related_infobox = await get_web_grounding_context(related_concepts_search_query)

        # augment the context with related concepts
        context.extend(related_context)
        citation_map.update(related_citation_map)
    
    try:
        async def streamer():
            async for event in explain_selected_topic(model, user_id).astream_events({
                "field_of_study": payload.field,
                "topic": payload.topic,
                "concept_hierarchy": "->".join(payload.concept_hierarchy[:-1]),
                "context": json.dumps(context, indent=2)
            }, version='v2'):
                if event["event"] == "on_prompt_start":
                    yield json.dumps({"citation_map": citation_map}) + "\n"
                    await asyncio.sleep(0.1)
                    yield json.dumps({"infobox": infobox}) + "\n"
                if event["event"] == "on_chain_stream":
                    yield json.dumps(event["data"]["chunk"]) + "\n"
                if event["event"] == "on_chat_model_end":
                    usage_metadata = event["data"]["output"].usage_metadata
                    auditlog = AuditLog(usage_metadata["input_tokens"], event["run_id"], model, usage_metadata["output_tokens"], "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)

        return StreamingResponse(streamer())
    except Exception as e:
        logging.error("An error occurred: %s", e)
        return JSONResponse({ "message": "An error occurred while performing inference."}, status_code=500)
