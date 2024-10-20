"""
This module is responsible for creating the 
OpenAI GPT model based on the model name and user id.
"""
from langchain_openai import ChatOpenAI
from application.handlers.token_handler import TokenUsageHandler

def get_openai_gpt_model(model_name:str, user_id:str, temperature=0.7) -> ChatOpenAI:
    """
    Creates an OpenAI GPT model based on the model name and user id.
    """
    if model_name == "gpt-4o-mini":
        return ChatOpenAI(
            model="gpt-4o-mini",
            temperature=temperature,
            callbacks=[TokenUsageHandler(user_id)]
        )
    elif model_name == "gpt-4o":
        return ChatOpenAI(
            model="gpt-4o",
            temperature=temperature,
            callbacks=[TokenUsageHandler(user_id)]
        )
    elif model_name == "gpt-4o-2024-05-13":
        return ChatOpenAI(
            model="gpt-4o-2024-05-13",
            temperature=temperature,
            callbacks=[TokenUsageHandler(user_id)]
        )
    elif model_name == "gpt-4o-2024-08-06":
        return ChatOpenAI(
            model="gpt-4o-2024-08-06",
            temperature=temperature,
            callbacks=[TokenUsageHandler(user_id)]
        )
    elif model_name == "gpt-4o-mini-2024-07-18":
        return ChatOpenAI(
            model="gpt-4o-mini-2024-07-18",
            temperature=temperature,
            callbacks=[TokenUsageHandler(user_id)]
        )
    else:
        raise RuntimeError("Model not supported")
