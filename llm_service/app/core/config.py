"""
Configuration management for the LLM service
Uses pydantic-settings for environment variable management
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True
    )

    # Application settings
    APP_NAME: str = "LearnTree LLM Service"
    DEBUG: bool = True
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    INSTANCE_ID: str = "unknown"

    # Database settings - Uses the same database as ASP.NET Core backend
    POSTGRES_HOST: str = ""
    POSTGRES_PORT: int = 0
    POSTGRES_USER: str = ""
    POSTGRES_PASSWORD: str = ""
    POSTGRES_DB: str = ""

    # CORS settings
    CORS_ORIGINS: List[str] = [
        "http://localhost:3001",
        "https://localhost:3001"
    ]

    # LLM settings (placeholder for future use)
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    TOGETHER_API_KEY: str = ""

    # Web Search settings
    BRAVE_API_KEY: str = ""

    @property
    def DATABASE_URL(self) -> str:
        
        """Construct async PostgreSQL database URL"""
        return (
            f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
            f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )


settings = Settings()
