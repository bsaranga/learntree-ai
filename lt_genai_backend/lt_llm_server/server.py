import asyncio
from fastapi import FastAPI
from dotenv import load_dotenv
from langserve import add_routes
from contextlib import asynccontextmanager
from chains.prevalidation import prevalidation
from rmqclient import RabbitMQClient

load_dotenv()

rmqclient: RabbitMQClient = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting app...")
    loop = asyncio.get_event_loop()
    rmqclient = RabbitMQClient(loop=loop)
    rmqclient.connect()
    yield
    print("Ending")

app = FastAPI(
    title="LearnTree LLM Server",
    version="0.1",
    description="The LLM backbone of LearnTree",
    lifespan=lifespan
)

add_routes(app, prevalidation, path="/prevalidation")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8100)