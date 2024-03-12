from dotenv import load_dotenv
from langchain_community.retrievers.you import YouRetriever
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser, XMLOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_core.prompts import ChatPromptTemplate
from langchain_anthropic import ChatAnthropic
from langchain.retrievers.document_compressors import CohereRerank
from langchain.retrievers import ContextualCompressionRetriever

load_dotenv()

# set up retriever, limit sources to one
retriever = YouRetriever(num_web_results=10, endpoint_type="search")

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

prompt = ChatPromptTemplate.from_template(
    """
    {id}
    Based on the context, in 100 words explain {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}.
    
    Context: {context}
    
    ----------------------------------------
    
    Additionally follow these formatting instructions:
    
    1. Mathematical notation should be formatted as LateX code enclosed by $ characters.
    2. The explanation shouldn't contain any titles, subtitles.
    3. The explanation can have multiple paragraphs for clarity.
    4. Do not summarize at the end of the explanation.
    """
)

def format_docs(docs):
    context = "\n\n".join(f"description: [{doc.page_content}],\nurl:[{doc.metadata['url']}]" for doc in docs)
    return context

compression_retreiver = ContextualCompressionRetriever(base_compressor=CohereRerank(top_n=5), base_retriever=retriever)

YouSearchChain = (
    RunnablePassthrough.assign(
        context=(lambda x: f"explain {x['topic']} related to {x['parentTopic']} and {x['field']}") | compression_retreiver | format_docs
    )
    | prompt
    | model
    | output_parser
)