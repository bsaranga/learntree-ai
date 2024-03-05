from langchain_community.chat_models import ChatCohere
from langchain.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from dotenv import load_dotenv
from langchain_community.retrievers import CohereRagRetriever

load_dotenv()

chat = ChatCohere(model="command-nightly", max_tokens=2056, temperature=0.75)
prompt = ChatPromptTemplate.from_template("Explain {topic} in the context of {field} comprehensively.")

chain = prompt | chat | StrOutputParser()

for t in chain.stream({"topic": "momentum", "field": "basic physics"}):
    print(t, end='')