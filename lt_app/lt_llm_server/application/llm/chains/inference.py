"""
Contains chain functions for graphs.
"""

from langchain_core.prompts import ChatPromptTemplate
from typing_extensions import Annotated, TypedDict, List
from application.factories.ai_model_factory import get_openai_gpt_model

# TypedDict

class ExplanationItem(TypedDict):
    """Structured explanation item from LLM"""

    passage: Annotated[str, "A passage of the full explanation"]
    citation_id: Annotated[List[int], "The citation ids of the passage"]

class Explanation(TypedDict):
    """Structured explanation from LLM"""

    explanation: Annotated[List[ExplanationItem], "The explanation of the topic, that consists of multiple passages"]

def explain_selected_topic(model: str, user_id: str):
    """
    Explains a selected topic
    """

    llm = get_openai_gpt_model(model, user_id, temperature=0.25)
    user_template = """\
    You're an expert of {field_of_study}, and you're tasked with explaining the topic of "{topic}".
    
    The topic is a leaf of the following concept hierarchy branch: {concept_hierarchy}.
    
    Use appropriate context from the following JSON collection:
    {context}
    
    Also feel free to use your own knowledge and experience to further enrich the explanation.
    
    Constraints:
    1. Do not put citation_ids in the explanation.
    2. Mix your own knowledge with the context.
    3. Return a structured explanation as defined (always include citation_ids in the citation_ids property).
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
    Write an effective web search query for the topic of "{topic}" belonging to the field of {field_of_study}.
    
    Additional constraints:
    1. Keep it short and simple.
    2. Return only the search query.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm
