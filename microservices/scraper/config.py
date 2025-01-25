"""
Configuration module that uses environment variables along 
with pydantic to configure the application.
"""
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

load_dotenv()

class Settings(BaseSettings):
    """Settings class that uses pydantic to configure the application."""
    bd_webunlocker_root: str
    zone: str
    token: str
    proxy_host: str
    proxy_port: int
    proxy_user: str
    proxy_pass: str

def get_settings():
    """Function that returns the settings for the application."""
    return Settings()
