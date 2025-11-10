import logging
from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from infrastructure.configuration.app_config import AppConfig
from infrastructure.configuration.asyncpoolprovider import AsyncConnectionPoolProvider

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

@asynccontextmanager
async def lifespan(app: FastAPI): # pylint: disable=redefined-outer-name
    """This is a custom lifespan context manager for the FastAPI app."""
    #pool_provider = AsyncConnectionPoolProvider()
    #await pool_provider.open()
    #await pool_provider.init_connection()    
    #------------------------------------------------------
    yield
    #------------------------------------------------------
    #await pool_provider.close()
    #AsyncConnectionPoolProvider.destroy_instance()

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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000)