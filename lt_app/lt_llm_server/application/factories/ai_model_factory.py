from langchain_openai import ChatOpenAI
from application.handlers.token_handler import token_handler, TokenUsageHandler

def get_openai_gpt_model(model_name:str, user_id:str, temperature=0.7) -> ChatOpenAI:
    if model_name == "gpt-4o-mini":
        return ChatOpenAI(model="gpt-4o-mini", temperature=temperature, callbacks=[TokenUsageHandler(token_handler, user_id)])
    elif model_name == "gpt-4o":
        return ChatOpenAI(model="gpt-4o", temperature=temperature, callbacks=[TokenUsageHandler(token_handler, user_id)])
    elif model_name == "gpt-4o-2024-05-13":
        return ChatOpenAI(model="gpt-4o-2024-05-13", temperature=temperature, callbacks=[TokenUsageHandler(token_handler, user_id)])
    elif model_name == "gpt-4o-2024-08-06":
        return ChatOpenAI(model="gpt-4o-2024-08-06", temperature=temperature, callbacks=[TokenUsageHandler(token_handler, user_id)])
    elif model_name == "gpt-4o-mini-2024-07-18":
        return ChatOpenAI(model="gpt-4o-mini-2024-07-18", temperature=temperature, callbacks=[TokenUsageHandler(token_handler, user_id)])
    else: 
        raise RuntimeError("Model not supported")