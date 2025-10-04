from dotenv import find_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

path = find_dotenv(".env")

class AppConfig(BaseSettings):
    openai_api_key: str
    cohere_api_key: str
    ydc_api_key: str
    togetherai_api_key: str
    anthropic_api_key: str
    fireworks_api_key: str
    mistral_api_key: str
    codestral_api_key: str
    openrouter_api_key: str
    database_url: str
    auth0_audience: str
    auth0_domain: str
    auth0_scope: str
    brave_api_key: str
    brave_root: str

    model_config = SettingsConfigDict(env_file=path, env_file_encoding="utf-8", case_sensitive=False)