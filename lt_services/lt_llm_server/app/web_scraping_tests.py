from dotenv import load_dotenv
import bs4
from langchain import hub
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import WebBaseLoader
from langchain_community.vectorstores import chroma
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain.prompts import ChatPromptTemplate

Chroma = chroma.Chroma

load_dotenv()

# Only keep post title, headers, and content from the full HTML.
bs4_strainer = bs4.SoupStrainer(["div", "h1", "h2", "p", "span"])
loader = WebBaseLoader(
    web_paths=("https://lilianweng.github.io/posts/2023-06-23-agent/", "https://en.wikipedia.org/wiki/Angular_momentum"),
    bs_kwargs={"parse_only": bs4_strainer},
)

docs = loader.load()

text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
splits = text_splitter.split_documents(docs)
vectorstore = Chroma.from_documents(documents=splits, embedding=OpenAIEmbeddings())

# Retrieve and generate using the relevant snippets of the blog.
retriever = vectorstore.as_retriever()
prompt = ChatPromptTemplate.from_template("""Use only the following context to answer the question:
                                          {context}
                                          Question: {question}
                                          IMPORTANT: If the question is not relevant to the context or the answer cannot be derived from the context. Return [ANSWER_NOT_FOUND]
                                          FOLLOW THESE RESPONSE FORMATTING INSTRUCTIONS: If mathematical equations are encountered, rewrite them as latex enclosed within $ characters.""")
llm = ChatOpenAI(model_name="gpt-4-1106-preview", temperature=0)


def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)


#resp = rag_chain.invoke('What are quarks?')
#print(resp)

#vectorstore.delete_collection()