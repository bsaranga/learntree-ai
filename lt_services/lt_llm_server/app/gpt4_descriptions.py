from dotenv import load_dotenv
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

system_message_1 = """You are a helpful assistant that will generate explanations for academic topics based on a given context. Please follow these instructions:
    1. The explanation should not contain any titles, subtitles.
    2. If appropriate for the topic include mathematical equations and expressions as LateX markdown between $ characters.
    3. The explanation should have multiple paragraphs for clarity.
    4. Do not write a conclusion at the end.
    5. Limit the explanation to about 100 words."""
    
human_message = """Based on the context explain {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}."""
    
    

gpt4explainer = ChatPromptTemplate.from_messages([("system", system_message_1), ("human", human_message)]) | model | output_parser