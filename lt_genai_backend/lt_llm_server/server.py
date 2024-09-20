from fastapi import Depends, FastAPI, Request
from langserve import add_routes
from contextlib import asynccontextmanager
from chains.prevalidation import prevalidation
from db.connection_provider import AsyncConnectionPoolProvider

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting app...")

    async with AsyncConnectionPoolProvider().get_connection() as pool:
        async with pool.connection() as conn:
            foo = await conn.execute("SELECT * FROM public.\"User\" ORDER BY id ASC")
            print(foo)

    yield
    print("Ending")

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