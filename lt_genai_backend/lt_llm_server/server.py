from fastapi import Depends, FastAPI, Request
from langserve import add_routes
from contextlib import asynccontextmanager
from chains.prevalidation import prevalidation
from db.connection_provider import AsyncConnectionPoolProvider

pool_provider: AsyncConnectionPoolProvider

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting app...")
    print("Initializing connection pool...")
    pool_provider = AsyncConnectionPoolProvider()
    await pool_provider.init_connection()
    yield
    print("Closing all connections...")
    await pool_provider.close_all()
    print("App closed.")

app = FastAPI(
    title="LearnTree LLM Server",
    version="0.1",
    description="The LLM backbone of LearnTree",
    lifespan=lifespan
)

async def foo(req: Request):
    print(req)

add_routes(app, prevalidation, path="/prevalidation", enabled_endpoints=['invoke'], dependencies=[Depends(foo)])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8100)