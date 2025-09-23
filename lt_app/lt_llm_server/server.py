"""
The server module where the FastAPI app is created and configured.
"""

from contextlib import asynccontextmanager
import logging
import logfire
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from application.services.memcache_service import MemCacheService
from config import get_settings
from infrastructure.redis.redis_manager import RedisManager
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider
from presentation.middleware.apikey_middleware import ApiKeyMiddleware
from presentation.middleware.jwt_middleware import JwtMiddleware
from presentation.middleware.gen_ai_model_validation_middleware import GenAIModelValidation
from presentation.routers import identity, dev

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    handlers=[logfire.LogfireLoggingHandler()]
)

@asynccontextmanager
async def lifespan(app: FastAPI): # pylint: disable=redefined-outer-name
    """This is a custom lifespan context manager for the FastAPI app."""
    print(app.title)
    pool_provider = AsyncConnectionPoolProvider()
    await pool_provider.open()
    await pool_provider.init_connection()

    memcache_service = MemCacheService()
    await memcache_service.initialize_model_pricing_cache()
    
    #------------------------------------------------------
    yield
    #------------------------------------------------------
    await pool_provider.close()
    AsyncConnectionPoolProvider.destroy_instance()

app = FastAPI(
    title="LearnTree LLM Server",
    version="0.1",
    description="REST API for LearnTree",
    lifespan=lifespan
)

origins = [
    "http://localhost",
    "http://localhost:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# middleware are executed reverse order, last added is executed first
app.add_middleware(GenAIModelValidation, activated_for=[
    ("POST", r"/cmapmetadata(\?.*)?"),
    ("GET", r"/cmapmetadata(\?.*)?"),
    ("POST", r"/graph/node/expand"),
    ("POST", r"/chat(\?.*)?"),
])

app.add_middleware(JwtMiddleware, ignore_for=[
    ("GET", r"/docs(\?.*)?"),
    ("GET", r"/openapi.json"),
    ("OPTIONS", r"/.*"),
    ("GET", r"/dev(/[\w]+)?(\?.*)?"),
])

app.include_router(identity.identity_router)
app.include_router(dev.dev_router)

logfire.configure()
logfire.instrument_psycopg()
logfire.instrument_fastapi(app)

if __name__ == "__main__":
    import uvicorn
    settings = get_settings()
    print(f"CPU/Memory Cost Factor: {settings.cpu_mem_cost_factor}")
    print(f"CPU Block Size: {settings.cpu_block_size}")
    print(f"CPU Parallelization: {settings.cpu_parallelization}")
    print(f"Memory Limit: {settings.memory_limit}")
    print(f"CPU Derived Key Length: {settings.cpu_derived_key_length}")
    uvicorn.run("server:app", host="0.0.0.0", port=8000)
