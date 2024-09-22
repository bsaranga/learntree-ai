import os
from typing import Any, Dict
import jwt
import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from langserve import add_routes
from contextlib import asynccontextmanager
from langchain_core.runnables import RunnableLambda
from chains.prevalidation import prevalidation, get_prevalidation_chain
from db.connection_provider import AsyncConnectionPoolProvider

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

@app.middleware("http")
async def jwt_authentication(req: Request, call_next):
    
    token = req.cookies.get("learntree_token")

    if token is None:
        return JSONResponse(status_code=401, content={"error": "Unauthorized"})

    AUTH_SECRET = os.getenv("AUTH_SECRET")
    AUDIENCE = os.getenv("AUTH_AUDIENCE")
    ISSUER = os.getenv("AUTH_ISSUER")

    if not AUTH_SECRET:
        logging.error("AUTH_SECRET is not set")
        return JSONResponse(status_code=500, content={"error": "Internal Server Error"})
    
    if not AUDIENCE:
        logging.error("AUDIENCE is not set")
        return JSONResponse(status_code=500, content={"error": "Internal Server Error"})
    
    if not ISSUER:
        logging.error("ISSUER is not set")
        return JSONResponse(status_code=500, content={"error": "Internal Server Error"})

    try:
        payload = jwt.decode(token, AUTH_SECRET, algorithms=["HS256"], audience=AUDIENCE, issuer=ISSUER)
        req.state.user = payload
    except jwt.ExpiredSignatureError as e:
        error_message = str(e)
        logging.error(f"Token has expired: {error_message}")
        return JSONResponse(status_code=401, content={"error": "Token has expired"})
    except jwt.InvalidTokenError as e:
        error_message = str(e)
        logging.error(f"Invalid token: {error_message}")
        return JSONResponse(status_code=401, content={"error": "Invalid token"})
    
    return await call_next(req)

def config_modifier(config: Dict[str, Any], request: Request) -> Dict[str, Any]:
    if hasattr(request.state, "user"):
        if "model_kwargs" not in config:
            config["model_kwargs"] = {}
        config["model_kwargs"]["user_id"] = request.state.user['id']
        return config
    else:
        return config

add_routes(app, RunnableLambda(get_prevalidation_chain), path="/prevalidation", enabled_endpoints=['invoke'], per_req_config_modifier=config_modifier)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000)