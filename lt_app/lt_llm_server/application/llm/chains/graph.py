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
    You're an expert of {field_of_study}, and you're tasked with generating concepts for a concept map \
    named "{name_of_concept_map}".
    
    Here's the direct prompt from the user, which may contain hints to guide your response,
    Prompt: ```{guiding_prompt}```
    
    First, create a central concept after considering the prompt and the field of study. \
    Then, list EXACTLY {num} closely related concepts to the central concept. \
    
    Finally, return the concepts in the following custom format:
    central concept⊕related concept 1⊕related concept 2⊕related concept 3⊕related concept 4⊕related concept 5⊕...
    
    Custom formatting guide:
    Each concept should be separated by the '⊕' symbol.
    
    Constraints:
    1. Strictly follow the custom formatting guide. Do not include any other information in the output.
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
    
    By `expansion`, we mean that you need to list sub-concepts that are related to "{node_name}" \
    
    The concept of interest (that is {node_name}) has a conceptual hierarchy that can be used as a guide to determine the direction in which the sub-concepts should be generated. \
    
    Consider the progression of the conceptual hierarchy to determine if a broad concept is being expanded or a specific concept is being detailed.
    
    This is the concept hierarchy:
    {concept_hierarchy}
        
    Feel free to list between 1 to 10 sub-concepts following this rubric:
    a. DO NOT INVENT sub-concepts. For example, if the concept is "Isaac Newton", you can list "Principia Mathematica", "Newton's Laws of Motion", etc as a sub-concepts, but not "Isaac Newton's Contributions to Physics", because:
        i. It is not a real concept.
        ii. It is a categorical concept.
    b. List sub-concepts that are very closely related to {node_name} in the context of {cmap_name} and {field_of_study}.
    c. List sub-concepts that could be distant to {node_name} but related still within the context of {field_of_study}.
    d. If you can't list atleast 1 meaningful sub-concept related to {node_name} and {cmap_name} within the context of {field_of_study}, return the word "DONE".
    
    Return the concepts in the following custom format:
    sub-concept 1⊕sub-concept 2⊕sub-concept 3⊕sub-concept 4⊕sub-concept 5⊕...
    
    Custom formatting guide:
    Each concept should be separated by the '⊕' symbol.
    
    Here's a bag of concepts that we already have: {bag_of_concepts}
    
    Optionally if a concept that is related to {node_name} is in the bag of concepts in a lexically similar form, use the same concept name from the bag without any changes.
    
    Constraints:
    1. Keep concepts short. Avoid generating categorical or empty concepts.
    2. 7/10 of the sub-concepts should be new and should not exist in the bag of concepts, while following the rubric above.
    3. Strictly follow the custom formatting guide. Do not include any other information in the output.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm
