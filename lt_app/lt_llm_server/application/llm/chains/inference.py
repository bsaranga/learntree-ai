"""
Contains chain functions for graphs.
"""

from langchain_core.prompts import ChatPromptTemplate
from application.factories.ai_model_factory import get_openai_gpt_model
import json
from pathlib import Path

# Load the explanation schema from the JSON file
schema_path = Path(__file__).parent / "schemas" / "explanation_schema.json"
with schema_path.open("r", encoding="utf-8") as schema_file:
    explanation_schema = json.load(schema_file)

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
    
    return prompt | llm.with_structured_output(schema=explanation_schema, method='json_schema')

def generate_search_query(model: str, user_id: str):
    """
    Generates a search query
    """

    llm = get_openai_gpt_model(model, user_id, temperature=0)
    user_template = """\
    Write an effective web search query for "{topic}"
    
    Here's supporting info:
    Context: {main_topic}
    Broad Field: {field_of_study}
    
    The search query should be `{topic}` paired with the field of study it belongs to.
    Use the supporting info to decide the most appropriate field of study.
    Example: given "photosynthesis", search query should be "photosynthesis biology".
    If the topic seems ambiguous, use the Context and Broad Field to disambiguate.
    
    Constraints:
    - Return only the search query.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm
