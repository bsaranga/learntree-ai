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
    poll_interval: int

def get_settings():
    """Function that returns the settings for the application."""
    return Settings()
