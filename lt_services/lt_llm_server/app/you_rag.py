from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from custom_you_retreiver.you_retreiver import YouRetriever
from langchain_core.runnables import RunnablePassthrough

load_dotenv()

# set up retriever, limit sources to one
retriever = YouRetriever(num_web_results=1, endpoint_type="rag")

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

# set up prompt that expects one question
prompt = ChatPromptTemplate.from_template(
    """In less than 25 words. Explain '{topic}' in 1 sentence based on the context.\nContext: {context}"""
)

def format_docs(docs):
    return "".join(doc.page_content for doc in docs)

# set up chain - same as above
chain = (
    RunnablePassthrough.assign(context=(lambda x: x["topic"]) | retriever | format_docs)
    | prompt
    | model
    | output_parser
)

#docs = retriever.get_relevant_documents('heisenberg\'s uncertainty principle')

for s in chain.stream({"topic": "classical mechanics"}):
    print(s, end="", flush=True)