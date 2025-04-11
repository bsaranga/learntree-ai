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
