"""
Contains chain functions for graphs.
"""

from typing import List
from langchain_core.prompts import ChatPromptTemplate
from typing_extensions import Annotated, TypedDict
from application.factories.ai_model_factory import get_openai_gpt_model

# TypedDict

class ExplanationItem(TypedDict):
    """Structured explanation item from LLM"""

    passage: Annotated[str, "A paraphrased passage of the full explanation"]
    citation_id: Annotated[int, "The citation id of the paraphrased passage"]

class Explanation(TypedDict):
    """Structured explanation from LLM"""

    explanation: Annotated[List[ExplanationItem], "The explanation of the topic, that consists of multiple paraphrased passages"]

def explain_selected_topic(model: str, user_id: str):
    """
    Explains a selected topic
    """

    llm = get_openai_gpt_model(model, user_id, temperature=0.25)
    user_template = """\
    You're an expert of {field_of_study}, and you're tasked with explaining the topic of "{topic}".
    
    Use appropriate context from the following JSON collection:
    {context}
    
    Also feel free to use your own knowledge and experience to further enrich the explanation.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm.with_structured_output(Explanation)

def generate_search_query(model: str, user_id: str):
    """
    Generates a search query
    """

    llm = get_openai_gpt_model(model, user_id, temperature=0.25)
    user_template = """\
    Write an effective web search query for the topic of "{topic}" in the field of {field_of_study}.
    
    * Keep it short and simple.
    * Return only the search query.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm
