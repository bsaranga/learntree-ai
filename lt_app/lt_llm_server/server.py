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
from presentation.routers import classifier, dev, graph, identity, prevalidation, profile, conceptmapmetadata, user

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
    redis_manager = RedisManager("redis://localhost:6379/0")
    await redis_manager.get_client().set("Status", "OK")
    #------------------------------------------------------
    yield
    #------------------------------------------------------
    await redis_manager.get_client().flushall()
    await redis_manager.get_client().aclose()
    await redis_manager.close()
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
    "http://localhost:3000",
    "http://192.168.1.6:3000"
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
        ("POST", r"/prevalidation(\?.*)?"),
        ("POST", r"/cmapmetadata(\?.*)?"),
        ("GET", r"/cmapmetadata(\?.*)?"),
        ("POST", r"/classify(\?.*)?")
    ])

app.add_middleware(JwtMiddleware, ignore_for=[
    ("GET", r"/docs(\?.*)?"), ("GET", r"/openapi.json"),
    ("POST", r"/token"), ("GET", r"/user(\?.*)?"),
    ("POST", r"/user(\?.*)?"), ("OPTIONS", r"/.*"),
    ("GET", r"/dev(/[\w]+)?(\?.*)?"), ("POST", r"/auth_cred"),
    ])

app.add_middleware(ApiKeyMiddleware, activated_for=[
        ("POST",r"/token"), ("GET", r"/user(\?.*)?"), ("POST", r"/user(\?.*)?"),
        ("GET", r"/dev(/[\w]+)?(\?.*)?")
    ])

app.include_router(prevalidation.prevalidation_router)
app.include_router(classifier.classification_router)
app.include_router(profile.profile_router)
app.include_router(conceptmapmetadata.conceptmapmetadata_router)
app.include_router(identity.identity_router)
app.include_router(user.user_router)
app.include_router(graph.graph_router)
app.include_router(dev.memcache_router)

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
