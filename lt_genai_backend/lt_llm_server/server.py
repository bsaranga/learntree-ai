from fastapi import FastAPI
from dotenv import load_dotenv
from langserve import add_routes
from contextlib import asynccontextmanager
from chains.prevalidation import prevalidation

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting app...")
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