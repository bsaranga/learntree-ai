"""
Contains chain functions for graphs.
"""

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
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

def get_cmap_initializer_chain(model: str, user_id: str):
    """Initializes the basic cmap"""

    llm = get_openai_gpt_model(model, user_id, temperature=0.25)

    user_template = """\
    You're an expert mentor of {field_of_study} and related fields.

    The student wants to create a concept map named "{name_of_concept_map}".

    A student also has the following guiding prompt: "{guiding_prompt}".

    Consider the guiding prompt as our big picture when generating related concepts.

    A student has collected the following seed concepts: {seed_topics}.
    
    For the concept of {selected_seed_topic}, list {num} other closely related concepts, \
    that also has a close hierarchical relationship with one of {seed_topics}
    
    Avoid making the concepts too long. A concept is different from a topic, therefore focus on giving concise \
    terminology, phenomenon or idea(s) that pertain to {field_of_study}.

    The concepts should fit the following JSON schema:
    ```json
    [
        "concept 1",
        "concept 2"
        ...
    ]
    ```
    Optionally, if the new concept relates to a seed concept from the list above, append that seed concept after a colon
    ```json
    [
        "concept 1:seed concept",
        "concept 2:seed concept"
        ...
    ]
    ```

    Use normal english capitalization. Don't leave a space between the colon and topics during separation.
    
    Rules and constraints:
    1. The new concept should be conceptually related to the seed concept.
    2. The new concept should be related to the field of {field_of_study}.
    3. The new concept should be generated with the guiding prompt in mind.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm | JsonOutputParser()

def get_seed_concept_chain(model:str, user_id:str):
    """Generates seed concepts"""

    llm = get_openai_gpt_model(model, user_id, temperature=0.85)

    seed_concept_prompt = """\
    Here's an intent of inquiry to gain knowledge about something. You're an expert in listing core concepts \
    that will lead me to understand more about what I want. Suppose I ask you why the sky is blue, you will give me a list of \
    fundamental concepts like 'Scattering of light', 'Rayleigh scattering', 'Atmospheric Composition', etc...

    Avoid making the concepts too long, be concise and focus on listing phenomenon, terminology and ideas pertaining to the field \
    inferred from the intent. Do not generate concepts that are too specific or too general, and avoid making them sound like \
    contents of a textbook.

    Always give 5 concepts that are fundamental to the understanding of the intent, the first concept should be the \
    topic of interest as inferred from the intent.

    Intent: {intent}

    Formatting Instructions:
    Always return a JSON string with the following structure:
    {{
        "seed_concepts": ["concept_1", "concept 2", "concept 3", ....]
    }}
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', seed_concept_prompt)
    ])

    return prompt | llm | JsonOutputParser()
