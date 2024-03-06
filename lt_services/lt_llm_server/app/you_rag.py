from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.custom_you_retreiver.you_retreiver import YouRetriever
from langchain_core.runnables import RunnablePassthrough

load_dotenv()

# set up retriever, limit sources to one
retriever = YouRetriever(num_web_results=5, endpoint_type="rag", offset=1)

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

# set up prompt that expects one question
prompt = ChatPromptTemplate.from_template(
    """
    MAIN INSTRUCTIONS:
    You're an assistant that generates a comprehensive explanation of a topic based on a given context in addition to your knowledge.
    
    The context has blocks of descriptions separated by a new line. At the end of each block, the associated URL is provided.
    Disregard unnecessary information such as ads, links, and other off-topic things found in the block's description.
    
    In the response, do not make references to the context itself.
    At the end of the response, provide citations for the information used in the following format.
    
    ##StartCitations##
    {{
        Snippet: 'a snippet of text from the response',
        Url: 'the url of the source'
    }}
    ##
    {{
        Snippet: 'a snippet of text from the response',
        Url: 'the url of the source'
    }}
    ##
    ...
    ##EndCitations##
    
    Also provide a list of other references in the context that were not used to generate the response. In the following format.
    
    ##StartOtherReferences##
    {{
        Title: 'the title of the source',
        Url: 'the url of the source'
    }}
    ##
    {{
        Title: 'the title of the source',
        Url: 'the url of the source'
    }}
    ##
    ...
    ##EndOtherReferences##
    
    If the generated response has mathematical equations, format them as latex code wrapped within $ characters.
    
    If the generated response has computer code, format them as code blocks in the following format. Note the language name is only an example here,
    it can be anything.
        
    ```python
    # code goes here
    ```
    
    END OF MAIN INSTRUCTIONS.
    
    USER INPUT:
    
    Explain {topic} in the context of {field} based on the context.
    Context: {context}
    
    END OF USER INPUT
    """
)

def format_docs(docs):
    print("formatting")
    return "\n\n".join(f"description: [{doc.page_content}],\nurl:[{doc.metadata["url"]}]" for doc in docs)

# set up chain - same as above
YouRagChain = (
    RunnablePassthrough.assign(context=(lambda x: f"{x["topic"]} related to {x["field"]}") | retriever | format_docs)
    | prompt
    | model
    | output_parser
)

""" for s in chain.stream({"topic": "magnets", "field": "basic physics"}):
    print(s, end="", flush=True) """