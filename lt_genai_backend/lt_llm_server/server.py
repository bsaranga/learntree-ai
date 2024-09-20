from fastapi import Depends, FastAPI, Request
from langserve import add_routes
from contextlib import asynccontextmanager
from chains.prevalidation import prevalidation
from db.connection_provider import AsyncConnectionPoolProvider

async def fetch_all_users():
    pool_provider = AsyncConnectionPoolProvider()
    conn = await pool_provider.get_connection()
    try:
        async with conn.cursor() as cur:
            await cur.execute('SELECT * FROM public."User" ORDER BY id ASC')
            return await cur.fetchall()
    finally:
        await pool_provider.put_connection(conn)

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting app...")
    users = await fetch_all_users()
    for u in users:
        print(u)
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