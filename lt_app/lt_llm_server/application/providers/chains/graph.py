"""
Contains chain functions for graphs.
"""

from langchain_core.prompts import ChatPromptTemplate
from application.factories.ai_model_factory import get_openai_gpt_model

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
