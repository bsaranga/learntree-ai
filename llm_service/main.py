"""
LearnTree AI - LLM Service
FastAPI service for LLM operations
"""
import logging
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine
from app.core.exception_handlers import register_exception_handlers
from app.routes import health, guardrail
from fastapi_bgtasks_dashboard import mount_bg_tasks_dashboard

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
    # NOTE: We do NOT create tables here. All tables are managed by EF Core migrations
    # in the ASP.NET Core backend. This service only reads/writes to existing tables.

    yield

    # Shutdown: Cleanup
    await engine.dispose()


app = FastAPI(
    title="LearnTree LLM Service",
    description="LLM operations service for LearnTree AI",
    version="1.0.0",
    lifespan=lifespan
)

mount_bg_tasks_dashboard(app)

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

# Include routers
global_prefix = "/api/llm"

app.include_router(health.router, prefix=global_prefix, tags=["health"])
app.include_router(guardrail.router, prefix=f"{global_prefix}/guardrail", tags=["guardrail"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
