"""
This module provides functions to create LangChain prompt chains 
for generating concept map names and descriptions using 
OpenAI GPT models. The chains are designed to return 
JSON outputs that fit specific schemas.
Functions:
    - get_namer_chain(model: str, user_id: str): 
        Creates a chain for generating a concept map name and field 
        based on input seed topics and an optional prompt.
    - get_descriptor_chain(model: str, user_id: str): 
        Creates a chain for generating a description of a concept map 
        based on input seed topics and an optional prompt.
"""
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from application.factories.ai_model_factory import get_openai_gpt_model

def get_namer_chain(model: str, user_id: str):
    """
    Creates a chain for generating a concept map name and field
    """
    llm = get_openai_gpt_model(model, user_id, temperature=0.85)

    user_template = """\
    You're an expert at classifying things. You always return JSON output \
    fitting the following schema: \
    
    {{
        "concept_map_name": "name of the concept map",
        "concept_map_field": "the field to which the concept map belongs to"
    }}

    The `concept_map_name` you provide should be based on the following input for a concept map creator, the `seed topics` \
    are the initial topics that are used to initialize the concept map. And the `prompt` (if not empty) is a \
    sentence that helps the LLM align the generation of subsequent topics for the concept map. \
    The `concept_map_field` is the field to which the concept map belongs to. Example: "Mathematics", "Physics", "Literature" etc.

    Input: {input}

    Important: The "concept_map_name" should be short and sweet, but also descriptive. \
    """

    prompt_template = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ]) 

    return prompt_template | llm | JsonOutputParser()

def get_descriptor_chain(model: str, user_id: str):
    """
    Creates a chain for generating a description of a concept map
    """
    llm = get_openai_gpt_model(model, user_id, temperature=0.9)

    user_template = """\
    You're an expert at describing a concept map given metadata. You always return JSON output \
    fitting the following schema: \
    
    {{
        "concept_map_description": "description of the concept map",
    }}

    Important: The description should NOT begin with "This concept map...", instead begin with words like, Explore, Discover, Learn, etc.

    The `description` you provide should be based on the following input for a concept map creator, the `seed topics` \
    are the initial topics that are used to initialize the concept map. And the `prompt` (if not empty) is a \
    sentence that helps the LLM align the generation of subsequent topics for the concept map. \

    Input: {input}

    Important: The "description" should be short.
    """

    prompt_template = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt_template | llm | JsonOutputParser()
