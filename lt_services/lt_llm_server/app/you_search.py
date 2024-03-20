from dotenv import load_dotenv
from langchain_community.retrievers.you import YouRetriever
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableParallel
from langchain_core.prompts import ChatPromptTemplate
from langchain.retrievers.document_compressors import CohereRerank
from langchain.retrievers import ContextualCompressionRetriever

load_dotenv()

# set up retriever, limit sources to one
retriever = YouRetriever(num_web_results=10, endpoint_type="search")

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

compression_retreiver = ContextualCompressionRetriever(base_compressor=CohereRerank(top_n=5), base_retriever=retriever)

def get_prompt(params):
    
    system_message_1 = """You are a helpful assistant that will generate explanations for academic topics based on a given context. Please follow these instructions:
    1. The explanation should not contain any titles, subtitles.
    2. The explanation should have multiple paragraphs for clarity.
    3. Do not write a conclusion at the end.
    4. Limit the explanation to about 100 words."""
    
    system_message_2 = """You are a helpful assistant that will generate explanations for academic topics based on a given context. Please follow these instructions:
    1. ALWAYS format mathematical equations and expressions as LateX markdown between $ characters.
    2. The explanation should not contain any titles, subtitles.
    3. The explanation should have multiple paragraphs for clarity.
    4. Do not write a conclusion at the end.
    5. Limit the explanation to about 100 words."""
    
    human_message = """Based on the context explain {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}.
    
    Context: {context}
    
    ------------------
    
    Finally, include citations and references to the sources you used to generate the explanation. Follow the format and instructions below:
    
    Citations should be between double percentage symbols like this:
    %%
    {{'cited_text': 'cited text from the generated explanation', 'url': 'url to the source']}},
    {{'cited_text': 'cited text from the generated explanation', 'url': 'url to the source']}},
    {{'cited_text': 'cited text from the generated explanation', 'url': 'url to the source']}},
    ...
    %%
    
    References should be between triple percentage symbols like this:
    %%%
    {{'site_title': 'title of the source', 'url': 'url to the source'}},
    {{'site_title': 'title of the source', 'url': 'url to the source'}},
    {{'site_title': 'title of the source', 'url': 'url to the source'}},
    ...
    %%%
    """
    
    if "yes" in params["include_math"]:
        return ChatPromptTemplate.from_messages([("system", system_message_2), ("human", human_message)])
    else:     
        return ChatPromptTemplate.from_messages([("system", system_message_1), ("human", human_message)])

def lower_case(output: str):
    return output.strip().lower().replace(".", "")

def format_docs(docs):
    context = "\n\n".join(f"description: [{doc.page_content}],\nurl:[{doc.metadata['url']}]" for doc in docs)
    return context

YouSearchChain = (
    RunnableParallel(
        topic = lambda x: x["topic"],
        parentTopic = lambda x: x["parentTopic"],
        field = lambda x: x["field"],
        context = (lambda x: f"explain {x['topic']} related to {x['parentTopic']} and {x['field']}") | compression_retreiver | format_docs,
        include_math = (lambda x: f"is there a chance of seeing mathematical notation in an explanation about {x['topic']} related to {x['parentTopic']} and {x['field']}? respond with only 'yes' or 'no'") | model | output_parser | lower_case
    )
    | get_prompt
    | model
    | output_parser
)