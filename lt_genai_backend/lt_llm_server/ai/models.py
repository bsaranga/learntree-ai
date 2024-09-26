import uuid
import logging
from dotenv import load_dotenv
from services import TokenUsage
from langchain_openai import ChatOpenAI
from langchain_openai import ChatOpenAI
from langchain_core.outputs import LLMResult
from db.connection_provider import AsyncConnectionPoolProvider

load_dotenv()

async def token_handler(response: LLMResult, user_id: str):
    
    pool_provider = AsyncConnectionPoolProvider()

    # write model usage to the database
    meta_data_id = str(uuid.uuid4())
    response_metadata = response.generations[0][0].model_dump()["message"]["response_metadata"]
    model_name = response_metadata["model_name"]
    token_usage = response_metadata["token_usage"]
    system_fingerptint = response_metadata["system_fingerprint"]
    output_tokens = int(token_usage["completion_tokens"])
    input_tokens = int(token_usage["prompt_tokens"])
    run_id = response.generations[0][0].model_dump()["message"]["id"]
    
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                await cur.execute(
                    "INSERT INTO \"AuditLog\" VALUES (%s, %s, %s, %s, %s, %s, %s)", 
                    (meta_data_id, user_id, input_tokens, run_id, model_name, output_tokens, system_fingerptint)
                )
        except Exception as e:
            await conn.rollback()
            logging.error(f"An error occurred: {e}")

def get_generative_model(model_name:str, user_id:str):
    if model_name == "gpt-4o-mini":
        return ChatOpenAI(model="gpt-4o-mini", callbacks=[TokenUsage(token_handler, user_id)])
    elif model_name == "gpt-4o":
        return ChatOpenAI(model="gpt-4o", callbacks=[TokenUsage(token_handler, user_id)])
    elif model_name == "gpt-4o-2024-05-13":
        return ChatOpenAI(model="gpt-4o-2024-05-13", callbacks=[TokenUsage(token_handler, user_id)])
    elif model_name == "gpt-4o-2024-08-06":
        return ChatOpenAI(model="gpt-4o-2024-08-06", callbacks=[TokenUsage(token_handler, user_id)])
    elif model_name == "gpt-4o-mini-2024-07-18":
        return ChatOpenAI(model="gpt-4o-mini-2024-07-18", callbacks=[TokenUsage(token_handler, user_id)])
    else: 
        raise RuntimeError("Model not supported")