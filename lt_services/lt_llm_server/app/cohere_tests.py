from dotenv import load_dotenv
from langchain.retrievers.cohere_rag_retriever import CohereRagRetriever
from customized_models.cohere import ChatCohere
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

cohere_chat_model = ChatCohere()

chain = ChatPromptTemplate.from_template("Explain {topic} in the context of {field}") | ChatCohere(model="command-r", streaming=True, temperature=0.1, connectors=[{"id": "web-search"}]) | StrOutputParser()

for chunk in chain.stream({"topic": "angular momentum", "field": "theoretical physics"}):
    print(chunk, end="")