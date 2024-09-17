from fastapi import FastAPI

from chains.prevalidation import prevalidation

from dotenv import load_dotenv
from langserve import add_routes

load_dotenv()

app = FastAPI(
    title="LearnTree LLM Server",
    version="0.1",
    description="The LLM backbone of LearnTree"
)

add_routes(app, prevalidation, path="/prevalidation")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8100)