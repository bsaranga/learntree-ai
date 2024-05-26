from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

load_dotenv()

prompt = ChatPromptTemplate.from_messages([
    ('system', 'You are an expert category theorist and an expert in the field of {field} that is capable of generating morphisms between categories of {field} for comprehensive knowledge graphs.'),
    ('user', '''given an knowledge graph entity {category} belonging to field of {field}, give entities strictly related to {category} and morphisms that describe the relationship of the related entity and {category} of the knowledge graph as a JSON list as the following example:- given the entity atom in the field of physics, following are the related entities: [{{"c": "nucleus", "m": "found at the center is"}}, {{"c": "sub-atomic particles", "m": "is composed of"}}, ...]. IMPORTANT: The morphism should read as a sentence from the entity to the related entity, like this: [entity] -morphism-> [related-entity]''')
])

model = ChatOpenAI(model='gpt-4o', temperature=0.25)

string_parser = JsonOutputParser()


first_level_chain = prompt | model | string_parser