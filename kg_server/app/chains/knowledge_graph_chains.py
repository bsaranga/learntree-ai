from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

load_dotenv()

prompt = ChatPromptTemplate.from_messages([
    ('system', 'You are an expert category theorist and an expert in the field of {field} that is capable of generating morphisms between categories of {field} for comprehensive knowledge graphs.'),
    ('user', (
        'given a knowledge graph entity "{category}" belonging to field of "{field}",' 
        ' give entities strictly related to "{category}" and morphisms that describe' 
        ' the relationship of the related entity and "{category}" of the knowledge graph'
        ' as a JSON list as the following example:-' 
        ' given the entity "atom" in the field of "physics", following are the related entities:' 
        ' [{{"c": "sub-atomic particles", "m": "is composed of"}}, {{"c": "isotopes", "m": "can form"}}, ...].' 
        ' IMPORTANT: The morphism should always be forward directed such that it read as a sentence from' 
        ' the entity "{category}" to the related entity that you generate,' 
        ' like this: [{category}] --the forward directional morphism you generate--> [the related entity that you generate]'))
])

model = ChatOpenAI(model='gpt-4o', temperature=0.2)

string_parser = JsonOutputParser()

first_level_chain = prompt | model | string_parser