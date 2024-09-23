from fastapi import FastAPI
from contextlib import asynccontextmanager
from db.connection_provider import AsyncConnectionPoolProvider
from routers import prevalidation
from middleware.jwt import JwtMiddleware

pool_provider: AsyncConnectionPoolProvider

@asynccontextmanager
async def lifespan(app: FastAPI):
    pool_provider = AsyncConnectionPoolProvider()
    await pool_provider.open()
    await pool_provider.init_connection()
    yield
    await pool_provider.close()

app = FastAPI(
    title="LearnTree LLM Server",
    version="0.1",
    description="The LLM backbone of LearnTree",
    lifespan=lifespan
)

app.add_middleware(JwtMiddleware)

app.include_router(prevalidation.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000)