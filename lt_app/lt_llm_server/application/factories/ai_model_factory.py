"""
This module is responsible for creating the 
OpenAI GPT model based on the model name and user id.
"""
import logfire
from langchain_openai import ChatOpenAI
from langchain_fireworks import ChatFireworks
from application.handlers.token_handler import TokenUsageHandler

def get_openai_gpt_model(model_name:str, user_id:str, temperature=0.7) -> ChatOpenAI:
    """
    Creates an OpenAI GPT model based on the model name and user id.
    """
    if model_name == "gpt-4o-mini":
        model = ChatOpenAI(
            model="gpt-4o-mini",
            temperature=temperature,
            stream_usage=True,
            callbacks=[TokenUsageHandler(user_id)]
        )
        logfire.instrument_openai(model.root_async_client)
        return model
    elif model_name == "gpt-4o":
        model = ChatOpenAI(
            model="gpt-4o",
            temperature=temperature,
            stream_usage=True,
            callbacks=[TokenUsageHandler(user_id)]
        )
        logfire.instrument_openai(model.root_async_client)
        return model
    elif model_name == "gpt-4o-2024-05-13":
        model = ChatOpenAI(
            model="gpt-4o-2024-05-13",
            temperature=temperature,
            stream_usage=True,
            callbacks=[TokenUsageHandler(user_id)]
        )
        logfire.instrument_openai(model.root_async_client)
        return model
    elif model_name == "gpt-4o-2024-08-06":
        model = ChatOpenAI(
            model="gpt-4o-2024-08-06",
            temperature=temperature,
            stream_usage=True,
            callbacks=[TokenUsageHandler(user_id)]
        )
        logfire.instrument_openai(model.root_async_client)
        return model
    elif model_name == "gpt-4o-mini-2024-07-18":
        model = ChatOpenAI(
            model="gpt-4o-mini-2024-07-18",
            temperature=temperature,
            stream_usage=True,
            callbacks=[TokenUsageHandler(user_id)]
        )
        logfire.instrument_openai(model.root_async_client)
        return model
    elif model_name == "deepseek-v3":
        model = ChatFireworks(
            model="accounts/fireworks/models/deepseek-v3",
            temperature=temperature,
            callbacks=[TokenUsageHandler(user_id)]
        )
        return model
    else:
        raise RuntimeError("Model not supported")
