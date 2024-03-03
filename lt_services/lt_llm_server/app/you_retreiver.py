from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_community.retrievers.you import YouRetriever
from langchain_core.runnables import RunnablePassthrough

load_dotenv()

# set up runnable
runnable = RunnablePassthrough

# set up retriever, limit sources to one
retriever = YouRetriever(num_web_results=5, endpoint_type="rag")

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

# set up prompt that expects one question
prompt = ChatPromptTemplate.from_template(
    """Based on the context provided, explain the topic in detail.
Context: {context}
Topic: {topic}"""
)

def format_docs(docs):
    return "".join(doc.page_content for doc in docs)

# set up chain - same as above
chain = (
    runnable.assign(context=(lambda x: x["topic"]) | retriever | format_docs)
    | prompt
    | model
    | output_parser
)

docs = retriever.get_relevant_documents("angular momentum")

print(format_docs(docs))

""" for s in chain.stream({"topic": "angular momentum"}):
    print(s, end="", flush=True) """