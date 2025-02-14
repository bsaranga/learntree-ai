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

    Classify the user prompt given below into a `concept_map_name` and `concept_map_field`. \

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

    Important: The description should begin with words like, Explore, Discover, Learn, Uncover, Unravel, etc.

    Based on the prompt below, write a `concept_map_description` based on the following thought process: \
    - What is the prompt about?
    - What is the main idea?
    - What are the key points?
    - What's most interesting about the prompt?
    
    Consolidate your thoughts into a 20-35 word description.

    Input: {input}
    """

    prompt_template = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt_template | llm | JsonOutputParser()
