"""
Contains chain functions for graphs.
"""

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from application.factories.ai_model_factory import get_openai_gpt_model


def get_cmap_initializer_chain(model: str, user_id: str):
    """Initializes the basic cmap"""

    llm = get_openai_gpt_model(model, user_id, temperature=0.85)

    user_template = """\
    You're an expert mentor of {field_of_study} and related fields of science.
    A student has the following guiding prompt: "{guiding_prompt}". \n
    Consider the guiding prompt as our big picture when generating related topics.
    A student has collected the following seed topics: {seed_topics}.
    The student wants to create a concept map named "{name_of_concept_map}".
    
    For the topic of {selected_seed_topic}, list {num} other conceptually related topics, \
    that also has a close conceptual relationship with one of {seed_topics}\
    The topics should fit the following JSON schema:
    ```json
    [
        "topic 1",
        "topic 2"
        ...
    ]
    ```
    Optionally, if the new topic relates to a seed topic from the list above, append that seed topic after a colon
    ```json
    [
        "topic 1:seed topic",
        "topic 2:seed topic"
        ...
    ]
    ```

    Use normal english capitalization. Don't leave a space between the colon and topics during separation.
    
    Rules and constraints:
    1. The new topics should be conceptually related to the seed topics.
    2. The new topics should be related to the field of {field_of_study}.
    3. The new topics should be generated with the guiding prompt in mind.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm | JsonOutputParser()

def get_seed_concept_chain(model:str, user_id:str):
    """Generates seed concepts"""

    llm = get_openai_gpt_model(model, user_id, temperature=0.85)

    seed_concept_prompt = """\
    Here's an intent of inquiry to gain knowledge or understand something. You're an expert in pointing out the most fundamental \
    concepts that will lead me to understand more about what I want. Suppose I ask you why the sky is blue, you will give me a list of \
    fundamental concepts like 'Scattering of light', 'Rayleigh scattering', 'Atmospheric Composition', etc...

    Avoid making the concepts too long, instead focus on giving concise "actual" concepts rather than collective topics.

    Always give 5 concepts that are fundamental to the understanding of the intent.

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
