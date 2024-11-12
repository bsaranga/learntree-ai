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
    You're an expert mentor of {field_of_study} and related fields of science.\
    A student has the following intent to learn: {guiding_prompt}.\n\
    A student has collected the following seed topics: {seed_topics}.\n\
    The student wants to create a concept map named "{name_of_concept_map}".\n\
    
    For the topic of {selected_seed_topic}, list {num} other related topics that fit \
    the following JSON schema:

    ```json
    [
        "topic1",
        "topic2"
        ...
    ]
    ```
    Optionally, if the new topic relates to a seed topic from the list above, append that seed topic after a colon
    ```json
    [
        "topic1:seed_topic",
        "topic2:seed_topic"
        ...
    ]
    ```

    Additionally, follow these formatting rules:
    1. Each topic should be a string without special characters. Numbers and hyphens are allowed.
    2. Each topic should be lowercase.
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm | JsonOutputParser()
