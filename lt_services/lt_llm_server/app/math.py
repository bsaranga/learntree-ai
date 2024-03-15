from dotenv import load_dotenv
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableLambda
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")

# set up output parser
output_parser = StrOutputParser()

prompt = ChatPromptTemplate.from_template(
    """
    Will an explanation about {topic} with respect to {field} contain any mathematical equations?
    Respond with only `yes` or `no`.
    """
)

prompt_without_eqn = ChatPromptTemplate.from_template("""Explain {topic} in the context of {field}""")
prompt_with_eqn = ChatPromptTemplate.from_template("""Explain {topic} in the context of {field}. Include equations if necessary, as LateX code""")

def lower_case(output: str):
    return output.strip().lower().replace(".", "")

def router(info):
    if "yes" in info["classification"]:
        return prompt_with_eqn | model | output_parser
    else:
        return prompt_without_eqn | model | output_parser

classification_chain = prompt | model | output_parser | lower_case

chosen_chain = { "classification": classification_chain, "topic": lambda x: x["topic"], "field": lambda x: x["field"] } | RunnableLambda(router)

print(chosen_chain.invoke({"topic": "nuclear model of the atom", "field": "chemistry"}))