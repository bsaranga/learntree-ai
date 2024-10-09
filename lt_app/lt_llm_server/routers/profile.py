import logging
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from infrastructure.database.asyncpoolprovider import AsyncConnectionPoolProvider

profile_router = APIRouter()

async def get_usage(user_id: str) -> float:
    pool_provider = AsyncConnectionPoolProvider._instance
    async with pool_provider.get_connection() as conn:
        try:
            async with conn.cursor() as cur:
                usage = await cur.execute("select total_cost from public.get_user_costs as c where c.\"userId\" = %s", (user_id,))
                res = await usage.fetchone()
                if res is None:
                    return 0.0
                return float(res[0])
        except Exception as e:
            await conn.rollback()
            logging.error(f"An error occurred: {e}")

@profile_router.get("/usage", tags=["Usage"])
async def usage(request: Request):
    user_id = request.state.user["id"]
    usage = await get_usage(user_id)
    return JSONResponse({"total_usage": '{:.8f}'.format(usage)})