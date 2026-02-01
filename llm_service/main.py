"""
LearnTree AI - LLM Service
FastAPI service for LLM operations
"""
import logging
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import init_db_pool, close_db_pool
from app.core.exception_handlers import register_exception_handlers
from app.routes import concept_graphs, conversations, health, guardrail, websocket

load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for startup and shutdown"""
    # Startup: Initialize resources
    logger.info("Initializing database connection pool...")
    await init_db_pool()
    logger.info("Database connection pool initialized")
    yield
    # Shutdown: Cleanup
    logger.info("Closing database connection pool...")
    await close_db_pool()
    logger.info("Database connection pool closed")


app = FastAPI(
    title="LearnTree LLM Service",
    description="LLM operations service for LearnTree AI",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register global exception handlers
register_exception_handlers(app)


# Instance ID middleware for debugging which instance handled each request
@app.middleware("http")
async def add_instance_header(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Instance-ID"] = settings.INSTANCE_ID
    return response


# Include routers
global_prefix = "/api/llm"

app.include_router(health.router, prefix=global_prefix, tags=["health"])
app.include_router(guardrail.router, prefix=f"{global_prefix}/guardrail", tags=["guardrail"])
app.include_router(concept_graphs.router, prefix=f"{global_prefix}/cgraphs", tags=["cgraphs"])
app.include_router(conversations.router, prefix=f"{global_prefix}/conversations", tags=["conversations"])
app.include_router(websocket.router, tags=["websocket"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
