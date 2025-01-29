"""
Configuration module that uses environment variables along 
with pydantic to configure the application.
"""
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

load_dotenv()

class Settings(BaseSettings):
    """Settings class that uses pydantic to configure the application."""
    database_url: str
    cpu_mem_cost_factor: int
    cpu_block_size: int
    cpu_parallelization: int
    cpu_derived_key_length: int
    memory_limit: int
    salt_length: int

class APISettings(BaseSettings):
    """Settings class that uses pydantic to configure the application."""
    brave_root: str
    brave_api_key: str

def get_settings():
    """Function that returns the settings for the application."""
    return Settings()

def get_api_settings():
    """Function that returns the settings for the application."""
    return APISettings()
