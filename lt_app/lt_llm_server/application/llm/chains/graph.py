"""
Contains chain functions for graphs.
"""

from langchain_core.prompts import ChatPromptTemplate
from application.factories.ai_model_factory import get_openai_gpt_model

#TODO: improve prompting, ask a question like "how is {topic} related to {cmap_name} in the context of {field}?" and list them as concepts
def create_level1_cmap(model: str, user_id: str):
    """Creates the 1st level of the concept map"""

    llm = get_openai_gpt_model(model, user_id, temperature=0.25)
    user_template = """\
    You're an expert of {field_of_study}, and you're tasked with generating the core concepts for a concept map \
    named "{name_of_concept_map}". Consider the prompt from the user: "{guiding_prompt}". \
    As it contains the specific needs of the user.
    
    First, create a central concept after considering the prompt and the field of study. \
    Then, list EXACTLY {num} closely related concepts to the central concept. \
    
    Finally, return the concepts in the following custom format:
    central concept⊕related concept 1⊕related concept 2⊕related concept 3⊕related concept 4⊕related concept 5⊕...
    
    Custom formatting guide:
    Each concept should be separated by the '⊕' symbol.
    
    Constraints:
    1. The central concept should be related to the field of {field_of_study}.
    2. The related concepts should be closely related to the central concept.
    3. The related concepts should be generated with the prompt in mind.
    4. The related concepts should be concise and not too long.
    5. Strictly follow the custom formatting guide. Do not include any other information in the output.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm

#TODO: improve prompting, ask a question like "how is {topic} related to {cmap_name} in the context of {field}?" and list them as concepts
def expand_given_node(model: str, user_id: str):
    """
    Expands a node in the concept map
    
    Args:
    model: The model to use
    user_id: The user id
    field_of_study: The field of study
    cmap_name: The concept map name
    node_name: The node name
    num: The number of sub-concepts
    """

    llm = get_openai_gpt_model(model, user_id, temperature=0.25)
    user_template = """\
    You're an expert of {field_of_study} in the context of {cmap_name}, and you're tasked with expanding the concept of "{node_name}" to several sub-concepts.
    
    By `expansion`, we mean that you need to list sub-concepts that are directly related to "{node_name}" \
    
    The concept of interest (that is {node_name}) has a conceptual hierarchy that can be used as a guide to determine the direction in which the sub-concepts should be generated. \
    
    Consider the progression of the conceptual hierarchy to determine if a broad concept is being expanded or a specific concept is being detailed.
    
    This is the concept hierarchy:
    {concept_hierarchy}
        
    Feel free to list atleast 7 sub-concepts ensuring relevance.
    
    Return the concepts in the following custom format:
    sub-concept 1⊕sub-concept 2⊕sub-concept 3⊕sub-concept 4⊕sub-concept 5⊕...
    
    Custom formatting guide:
    Each concept should be separated by the '⊕' symbol.
    
    Here's a bag of concepts that we already have: {bag_of_concepts}
    
    Optionally if a concept that is related to {node_name} is in the bag of concepts in a lexically similar form, use the same concept name from the bag without any changes.
    
    Constraints:
    1. The sub-concepts should be directly related to the main concept given above.
    2. The sub-concept should be concise and not too long.
    3. Avoid generating overly categorical concepts.
    4. 4/7 of the sub-concepts should be new and should not exist in the bag of concepts.
    5. Strictly follow the custom formatting guide. Do not include any other information in the output.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm
