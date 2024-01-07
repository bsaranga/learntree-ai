from dotenv import load_dotenv
from fastapi import FastAPI
from langserve import add_routes
from langchain.chat_models import ChatOpenAI
from fastapi.middleware.cors import CORSMiddleware
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import CommaSeparatedListOutputParser
from langchain.prompts.chat import SystemMessagePromptTemplate, HumanMessagePromptTemplate
from signal import signal, SIGTERM

from langchain.prompts import PromptTemplate

new_template = PromptTemplate(template='The valeus are: {values}', input_variables=['values'])
values = ['foo', 'bar', 'baz']
starterPrompt = new_template.format(values = values)

print(starterPrompt)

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

system_message = SystemMessagePromptTemplate.from_template("you are a helpful assistant that return lists of items as comma separated values. each item should be as concise as possible.")
initializingMessage = HumanMessagePromptTemplate.from_template("give 5 to 10 constituent topics of {topic} belonging to {field}. the topics should be relevant and focused.")
firstLevelMessage = HumanMessagePromptTemplate.from_template("give 5 to 10 constituent topics of {topic} with respect to {firstAncestor} that belongs to {field}. the topics should NOT be long sentences, instead they should be short and domain specific.")
subsequentMessage = HumanMessagePromptTemplate.from_template("give 5 to 10 constituent topics of {topic} with respect to {firstAncestor}. Use the following chain of topic(s) {topicHierarchy} that belongs to {field} as context. the topics should NOT be long sentences, instead they should be short and domain specific.")

starterPrompt = ChatPromptTemplate.from_messages([system_message, initializingMessage])
firstLevelPrompt = ChatPromptTemplate.from_messages([system_message, firstLevelMessage])
subsequentPrompt = ChatPromptTemplate.from_messages([system_message, subsequentMessage])

model = ChatOpenAI(model='gpt-4-1106-preview', temperature=0.1, presence_penalty=0.1)

add_routes(app, starterPrompt | model | output_parser | clean_and_lowercase, path="/topics")
add_routes(app, firstLevelPrompt | model | output_parser | clean_and_lowercase, path="/firstlevel-topics")
add_routes(app, subsequentPrompt | model | output_parser | clean_and_lowercase, path="/subsequent-topics")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000, workers=4)
