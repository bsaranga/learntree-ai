from dotenv import load_dotenv
from app.custom_retreivers.brave_retreiver import BraveRetreiver
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableParallel, RunnablePassthrough
from langchain_core.prompts import ChatPromptTemplate
from langchain.retrievers.document_compressors import CohereRerank
from langchain.retrievers import ContextualCompressionRetriever
from operator import itemgetter

load_dotenv()

# set up retriever, limit sources to one
retriever = BraveRetreiver()

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

#compression_retreiver = ContextualCompressionRetriever(base_compressor=CohereRerank(top_n=5), base_retriever=retriever)

def get_prompt(params):
    
    system_message_1 = """You are a helpful assistant that will generate explanations for academic topics based on a given context. Please follow these instructions:
    1. The explanation should not contain any titles, subtitles.
    2. The explanation should have multiple paragraphs for clarity.
    3. Do not write a conclusion at the end.
    4. Limit the explanation to about 100 words."""
    
    human_message = """Based on the context explain {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}.
    
    Context: {context}
    
    ------------------
    
    Finally, include citations and references to the sources you used to generate the explanation. Follow the format and instructions below:
    
    First generate the citations as a list of JSON objects, next generate the references as a list of JSON objects. All between double percentage symbols.
    %%
    {{'cited_text': 'cited text from the generated explanation', 'url': 'url to the source']}},
    {{'cited_text': 'cited text from the generated explanation', 'url': 'url to the source']}},
    {{'cited_text': 'cited text from the generated explanation', 'url': 'url to the source']}},
    ...
    {{'site_title': 'title of the source', 'url': 'url to the source'}},
    {{'site_title': 'title of the source', 'url': 'url to the source'}},
    {{'site_title': 'title of the source', 'url': 'url to the source'}},
    ...
    %%
    """
    
    return ChatPromptTemplate.from_messages([("system", system_message_1), ("human", human_message)])     
        
def lower_case(output: str):
    return output.strip().lower().replace(".", "")

def format_docs(docs):
    context = "\n\n".join(f"description: [{doc.page_content}],\nurl:[{doc.metadata['url']}],\ntitle:[{doc.metadata['title']}]" for doc in docs)
    return context

BraveSearchChain = (
    {
        "topic": RunnablePassthrough(),
        "parentTopic": RunnablePassthrough(),
        "field": RunnablePassthrough(),
        "context": (lambda x: f"{x['topic']}, and {x['parentTopic']} in the context of {x['field']}") | BraveRetreiver() | format_docs
    }
    | get_prompt
    | model
    | output_parser
)