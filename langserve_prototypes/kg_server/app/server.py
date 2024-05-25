from fastapi import FastAPI
from fastapi.responses import RedirectResponse
from langserve import add_routes
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

load_dotenv()

app = FastAPI()

origins = ['http://localhost:5173', 'http://127.0.0.1:5173']

app.add_middleware(
    CORSMiddleware, 
    allow_origins=origins, 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

prompt = ChatPromptTemplate.from_messages([
    ('system', 'You are a category theorist that is capable of generating morphisms between categories for knowledge graphs.'),
    ('user', '''given a categeory {category} belonging to field {field}, give other categories related to {category} and morphisms that describe the relationship as a JSON list as follows: [{{"c": "photon", "m": "is a carrier of energy"}}, {{"c": "particle", "m": "is a particle"}}, ...]''')
])

model = ChatOpenAI(model='gpt-4o', temperature=0.25)

string_parser = JsonOutputParser()

@app.get("/")
async def redirect_root_to_docs():
    return RedirectResponse("/docs")


simple_chain = prompt | model | string_parser

add_routes(app, simple_chain, path='/expand')

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
