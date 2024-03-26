from dotenv import load_dotenv
from customized_models.cohere import ChatCohere
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

template = """Explain {topic} in the context of {field}. Format any equation has LaTeX markup and put them between $ characters."""

chain = ChatPromptTemplate.from_template(template) | ChatCohere(model="command-r", streaming=True, temperature=0.1, connectors=[{"id": "web-search"}]) | StrOutputParser()

for chunk in chain.stream({"topic": "angular momentum", "field": "theoretical physics"}):
    print(chunk, end="")