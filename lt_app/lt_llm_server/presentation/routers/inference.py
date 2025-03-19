#pylint: disable=line-too-long
"""This module contains REST endpoints for LLM inference calls"""
import json
import logging
from typing import Annotated
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, ConfigDict
from application.llm.chains.inference import explain_selected_topic, generate_search_query
from application.repositories.audit_log_repository import AuditLogRepository
from application.services.search_service import get_web_grounding_context
from core.entities.auditlog import AuditLog
from presentation.utils.headers import CommonHeaders


inference_router = APIRouter()

class Explanation(BaseModel):
    """
    Represents a plain AI text prompt from the user
    """

    model_config = ConfigDict(
        extra='forbid',
    )
    field_of_study: str
    topic: str

@inference_router.post("/inf/exp", tags=["Inference"])
async def generate_explanation(
    payload: Explanation,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """Generates an explanation for a given topic"""

    user_id = request.state.user["id"]
    model = headers.GenAIModel

    search_query = await generate_search_query(model, user_id).ainvoke({
        "field_of_study": payload.field_of_study,
        "topic": payload.topic
    })

    context, citation_map, infobox = await get_web_grounding_context(search_query.content)

    try:
        async def streamer():
            async for event in explain_selected_topic(model, user_id).astream_events({
                "field_of_study": payload.field_of_study,
                "topic": payload.topic,
                "context": json.dumps(context, indent=2)
            }, version='v2'):
                if event["event"] == "on_prompt_start":
                    yield json.dumps({
                        "citation_map": citation_map,
                        "infobox": infobox,
                    }) + "\n"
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
