from ai.models import get_generative_model
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser


def get_namer_chain(model: str, user_id: str):
    
    llm = get_generative_model(model, user_id, temperature=0.85)

    user_template = """\
    You're an expert at naming things. You always return JSON output \
    fitting the following schema: \
    
    {{
        "concept_map_name": "name of the concept map"
    }}

    The name you provide should be based on the following input for a concept map creator, the `seed topics` \
    are the initial topics that are used to initialize the concept map. And the `prompt` (if not empty) is a \
    sentence that helps the LLM align the generation of subsequent topics for the concept map.

    Input: {input}

    Important: The "concept_map_name" should be short and sweet, but also descriptive. \
    """

    prompt_template = ChatPromptTemplate.from_messages([
        ('user', user_template)
    ])

    return prompt_template | llm | JsonOutputParser()