from dotenv import load_dotenv
from services import TokenUsage
from langchain_openai import ChatOpenAI
from langchain_openai import ChatOpenAI
from langchain_core.runnables import ConfigurableField

load_dotenv()

async def token_handler(response: any):
    # write model usage to the database
    print(response)

def get_generative_model(model_name:str):
    if model_name == "gpt-4o-mini":
        return ChatOpenAI(model="gpt-4o-mini", callbacks=[TokenUsage(token_handler)])
    else: 
        return None