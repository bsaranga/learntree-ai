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
    """

    prompt = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt | llm | JsonOutputParser()
