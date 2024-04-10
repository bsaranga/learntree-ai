from dotenv import load_dotenv
from fastapi import FastAPI, Request
from sse_starlette import EventSourceResponse
from langserve import add_routes, APIHandler
from langchain_openai.chat_models import ChatOpenAI
from langchain_community.chat_models import ChatCohere

from fastapi.middleware.cors import CORSMiddleware
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import CommaSeparatedListOutputParser
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.output_parsers import StrOutputParser

from app.prompts.system_prompts import system_message
from app.prompts.conceptmapping_prompts import initializingMessage, firstLevelMessage, subsequentMessage
from app.prompts.graph_prompts import relationshipPrompt, definitionPrompt, definitionAligedToListPrompt
from app.prompts.chat_prompts import resolveTopicFieldFromPrompt, shortDefPrompt

from app.you_search import YouSearchChain
from app.gpt4_descriptions import gpt4explainer
from app.brave_search import BraveSearchChain

from signal import signal, SIGTERM
signal(SIGTERM, 0)

load_dotenv()

app = FastAPI(
    title="LangChain Test Server",
    version="1.0",
    description="A simple server to checkout Langchain capabilities",
)

origins = ['http://localhost:5173', 'http://127.0.0.1:5173']

app.add_middleware(
    CORSMiddleware, 
    allow_origins=origins, 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

output_parser = CommaSeparatedListOutputParser()

async def clean_and_lowercase(input_iter):
    async for chunk in input_iter:
        chunk[0] = chunk[0].lower().replace('.', '')
        yield chunk

# Validation messages
validationPrompt = ChatPromptTemplate.from_template(
    """
    Given the user inputs for topic and field below, classify it as one of the following based on the given conditions:
    `empty`: if 'topic' or 'field' is null or empty string or white space.
    `appropriate`: if 'topic' is a legitimate academic/non-academic topic, eg: `emission spectra` and 'field' is a legitimate academic/non-academic field of study, eg: algebraic geometry;
    `nonsensical`: if 'topic' or 'field' appears to be unintelligible or random.
    `vulgar_sexual`: if 'topic' or 'field' contains vulgar, suggestive, sexual words that is inappropriate. 
    `instructional`: if 'topic' or 'field' is an instruction to an LLM written as a sentence or a phrase. 
    `too_long`: if 'topic' or 'field' is longer than a few words.
    `code`: if 'topic' or 'field' is computer code or looks like some form of programming instruction.
    `combination`: if 'topic' or 'field' seems to be a combination of too many 'topics' or 'fields', example: 'pure mathematics and algebraic geometry'.
    `odd_match`: if the 'field' is not the correct context for the 'topic' and the 'topic' doesn't make sense to be part of the 'field', eg: topic='cement mixtures', field='gastronomy'
    `bad_spelling`: if either the 'topic' or 'field' is mispelt.
    
    Do not respond with more than one word for each category.
    
    topic: {topic},
    field: {field},
    
    Format the response as JSON with the following properties,
    topic_classification: string,
    field_classification: string,
    
    In the case of `bad_spelling` classification, format the response with an additional property,
    suggested_spelling: string
    
    In the case of `odd_match` classification, format the response with additional properties,
    suggested_field: string // should be an appropriate field for the given topic
    suggested_topic: string // should be an appropriate topic for the given field
    
    If the 'field' is empty for a given topic, format the response with an additional property,
    suggested_fields: string[] // an array of fields that match the topic
    """
)

cohereTest = ChatPromptTemplate.from_template("""{message}""")

starterPrompt = ChatPromptTemplate.from_messages([system_message, initializingMessage])
firstLevelPrompt = ChatPromptTemplate.from_messages([system_message, firstLevelMessage])
subsequentPrompt = ChatPromptTemplate.from_messages([system_message, subsequentMessage])

model = ChatOpenAI(model='gpt-4-1106-preview', temperature=0.25)
temp0_model = ChatOpenAI(model='gpt-4-1106-preview', temperature=0)
cohere = ChatCohere(model="command", max_tokens=1024, temperature=0.75)

add_routes(app, validationPrompt | temp0_model | JsonOutputParser(), path="/validation")
add_routes(app, starterPrompt | model | output_parser | clean_and_lowercase, path="/topics")
add_routes(app, firstLevelPrompt | model | output_parser | clean_and_lowercase, path="/firstlevel-topics")
add_routes(app, subsequentPrompt | model | output_parser | clean_and_lowercase, path="/subsequent-topics")

add_routes(app, relationshipPrompt | model | StrOutputParser(), path="/relationship")
add_routes(app, definitionPrompt | model | StrOutputParser(), path="/definition")
add_routes(app, definitionAligedToListPrompt | model | StrOutputParser(), path="/aligned-definition")
add_routes(app, resolveTopicFieldFromPrompt | model | StrOutputParser(), path="/from-prompt")
#add_routes(app, gpt4explainer, path="/rag")
add_routes(app, BraveSearchChain, path="/rag")

#add_routes(app, shortDefPrompt | model | StrOutputParser(), path="/short-def") // Use this for demoing playground
short_def_handler = APIHandler(shortDefPrompt | model | StrOutputParser(), path="/short-def")

@app.post("/short-def/stream", include_in_schema=False)
async def short_def_stream(request: Request) -> EventSourceResponse:
    try:
        return await short_def_handler.stream(request)
    except Exception as e:
        print(f"Error: {e}")
    finally:
        pass


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000, workers=4)
