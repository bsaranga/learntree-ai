from typing import Annotated
from baml_py import ClientRegistry
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from application.dtos.request.chatinit import ChatInitDTO
from application.repositories.audit_log_repository import AuditLogRepository
from baml_client.async_client import b
from baml_client.types import ChatInitPayload, InitialCmap
from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionChunk

from core.entities.auditlog import AuditLog
from presentation.utils.headers import CommonHeaders

chat_router = APIRouter()

@chat_router.post("/chat/{cmap_id}/init", tags=["Chat"])
async def chat_init(
    cmap_id: str,
    payload: ChatInitDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository)):
    """Initializes a chat session with the given cmap ID."""
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        
        cr = ClientRegistry()
        if model == 'gpt-4o' or model == 'gpt-4o-2024-08-06' or model == 'gpt-4o-2024-05-13':
            cr.set_primary('CustomGPT4o')
        elif model == 'gpt-4o-mini':
            cr.set_primary('CustomGPT4oMini')
        
        initial_cmap = InitialCmap(rootNode=payload.initial_cmap.rootNode, childNodes=payload.initial_cmap.childNodes)
        chat_init_payload = ChatInitPayload(initial_cmap=initial_cmap, prompt=payload.prompt)
        
        async def stream_resp():
            client = AsyncOpenAI()
            request = await b.stream_request.InitiateChat(chat_init=chat_init_payload, baml_options={
                "client_registry": cr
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
                    auditlog = AuditLog(input_tokens, f"/chat/{cmap_id}/init", model, output_tokens, "")
                    await auditlog_repo.save_auditlog(user_id, auditlog)
            
        return StreamingResponse(stream_resp())
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)