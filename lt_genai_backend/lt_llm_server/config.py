from dotenv import load_dotenv
from functools import lru_cache
from pydantic_settings import BaseSettings

load_dotenv()

class Settings(BaseSettings):
    db_user: str

@lru_cache()
def get_settings():
    return Settings()