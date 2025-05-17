from datetime import datetime
from typing import Annotated, Any, List
from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import JSONResponse, StreamingResponse
from application.dtos.request.chat_history import ChatHistoryDTO, Sender
from application.dtos.request.chatinit import ChatInitDTO
from application.factories.client_registry import get_client_registry
from application.repositories.audit_log_repository import AuditLogRepository
from application.repositories.chat_history_repository import ChatHistoryRepository
from baml_client.async_client import b
from baml_client.types import ChatInitPayload, InitialCmap
from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionChunk
from core.entities.auditlog import AuditLog
from presentation.utils.headers import CommonHeaders
from uuid import uuid4

chat_router = APIRouter()

@chat_router.post("/chat/{cmap_id}/init", tags=["Chat"])
async def chat_init(
    cmap_id: str,
    payload: ChatInitDTO,
    headers: Annotated[CommonHeaders, Header()],
    request: Request,
    auditlog_repo: AuditLogRepository = Depends(AuditLogRepository),
    chat_history_repo: ChatHistoryRepository = Depends(ChatHistoryRepository)
):
    """Initializes a chat session with the given cmap ID."""
    try:
        user_id = request.state.user["id"]
        model = headers.GenAIModel
        
        cr = get_client_registry(model)
        
        conversation_id = uuid4()
        
        await chat_history_repo.save_chat_message(ChatHistoryDTO(
            conversation_id=conversation_id,
            concept_map_id=cmap_id,
            sender=Sender.user,
            message=payload.prompt,
            timestamp=datetime.utcnow(),
            metadata={"model": model}
        ))
        
        initial_cmap = InitialCmap(rootNode=payload.initial_cmap.rootNode, childNodes=payload.initial_cmap.childNodes)
        chat_init_payload = ChatInitPayload(initial_cmap=initial_cmap, prompt=payload.prompt)
        
        async def stream_resp():
            client = AsyncOpenAI()
            request = await b.stream_request.InitiateChat(chat_init=chat_init_payload, baml_options={
                "client_registry": cr
            })
            stream = await client.chat.completions.create(**request.body.json())
            
            last_chunk: ChatCompletionChunk | None = None
            full_response = ""
            
            async for chunk in stream:
                last_chunk = chunk
                if len(chunk.choices) > 0 and chunk.choices[0].delta.content is not None:
                    full_response += chunk.choices[0].delta.content
                    yield chunk.choices[0].delta.content
                    
            if full_response:
                await chat_history_repo.save_chat_message(ChatHistoryDTO(
                    conversation_id=conversation_id,
                    concept_map_id=cmap_id,
                    sender=Sender.assistant,
                    message=full_response,
                    timestamp=datetime.utcnow(),
                    metadata={"model": model}
                ))
            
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
    
@chat_router.get("/chat/{cmap_id}/history", tags=["Chat"])
async def get_chat_history(
    cmap_id: str,
    chat_history_repo: ChatHistoryRepository = Depends(ChatHistoryRepository)
) -> List[ChatHistoryDTO] | Any:
    """Retrieves all chat messages for a given concept map ID."""
    try:
        chat_history = await chat_history_repo.get_chat_history_by_concept_map_id(cmap_id)
        return chat_history
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)