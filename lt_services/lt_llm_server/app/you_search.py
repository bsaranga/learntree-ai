from dotenv import load_dotenv
from langchain_community.retrievers.you import YouRetriever
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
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

classification_prompt = ChatPromptTemplate.from_template(
    """
    Will an explanation about {topic} and {parentTopic} with respect to {field} contain any mathematical equations?
    Respond with only `yes` or `no`.
    """
)

standard_prompt = ChatPromptTemplate.from_template(
    """
    You are a helpful agent that will generate explanations of academic topics. Please follow the following instructions:
    1. The explanation shouldn't contain any titles, subtitles.
    2. The explanation should have multiple paragraphs for clarity.
    3. Do not summarize or conclude at the end of the explanation.
    4. Do not include any mathematical notation.
    
    Based on the context explain in 200 words {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}.
    
    Context: {context}
    """
)

eqn_prompt = ChatPromptTemplate.from_template(
    """
    You are a helpful agent that will generate explanations of academic topics. Please follow the following instructions:
    1. Always include mathematical equations and expressions as LateX code enclosed by a single $ character.
    2. The explanation shouldn't contain any titles, subtitles.
    3. The explanation should have multiple paragraphs for clarity.
    4. Do not summarize or conclude at the end of the explanation.
    
    Based on the context explain in 200 words {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}.
    
    Context: {context}
    """
)

compression_retreiver = ContextualCompressionRetriever(base_compressor=CohereRerank(top_n=5), base_retriever=retriever)

def lower_case(output: str):
    return output.strip().lower().replace(".", "")

def format_docs(docs):
    context = "\n\n".join(f"description: [{doc.page_content}],\nurl:[{doc.metadata['url']}]" for doc in docs)
    return context

def router(info):
    if "yes" in info["classification"]:
        return eqn_prompt
    else:
        return standard_prompt

classification_chain = classification_prompt | model | output_parser | lower_case

chosen_chain = { "classification": classification_chain, "topic": lambda x: x["topic"], "field": lambda x: x["field"], "parentTopic": lambda x: x["parentTopic"], "context": lambda x: x["context"] } | RunnableLambda(router)

YouSearchChain = (RunnablePassthrough.assign( context=(lambda x: f"explain {x['topic']} related to {x['parentTopic']} and {x['field']}") | compression_retreiver | format_docs) 
            | chosen_chain
            | model
            | output_parser
        )