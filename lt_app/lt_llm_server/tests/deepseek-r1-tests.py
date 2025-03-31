from dotenv import load_dotenv
from langchain_fireworks import ChatFireworks
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

model = ChatFireworks(model="accounts/fireworks/models/deepseek-r1", temperature=0.1, streaming=True)

user_template = """\
    You're an expert of {field_of_study}, and you're tasked with creating a concept map named {concept_map_name}".
    
    You need to create a concept map based on the following user prompt: "{user_prompt}".
    
    A concept map has a central node, and multiple child nodes. The immediate children of the central node are called first-level nodes.
    
    The first level nodes capture core concepts of the central node.
    
    List the central node and first-level nodes in a JSON format.
    """

prompt = ChatPromptTemplate.from_messages([
    ('user', user_template)
])

chain = prompt | model

dict = {
    "concept_map_name": "The beginning of the Universe",
    "field_of_study": "Physics",
    "user_prompt": "I want to understand the beginning of the Universe, particularly the big bang theory, singularities and black holes.",
}

for chunk in chain.stream(dict):
    if 'usage_metadata' in chunk:
        print(chunk.usage_metadata)
    print(chunk.content, end='', flush=True)