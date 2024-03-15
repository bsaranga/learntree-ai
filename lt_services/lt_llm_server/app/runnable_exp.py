from dotenv import load_dotenv
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda, RunnableParallel
from langchain_core.prompts import ChatPromptTemplate
from operator import itemgetter

load_dotenv()

prompt = ChatPromptTemplate.from_template("""Give a short and sweet greeting. Make it 15 words or less.""")
model = ChatOpenAI(model='gpt-4-1106-preview')
output_parser = StrOutputParser()

'''
translator = ChatPromptTemplate.from_template("""Translate the given greeting to {language}.\n Greeting: {greeting}""")
passthru = RunnablePassthrough.assign(greeting = prompt | model | output_parser)
translate_chain = passthru | translator | model | output_parser
'''

philosophical = ChatPromptTemplate.from_template("Write a short but deep philosophical line.") | model
poem_chain = ChatPromptTemplate.from_template("Write an ultra short poetic line") | model

translate_chain = ChatPromptTemplate.from_template("""Translate the following philosophical line and poem to {language}. Philosophical Line: {joke}, Poem: {poem}""")

total_chain = RunnableParallel(joke = philosophical, poem = poem_chain, language = RunnablePassthrough()) | translate_chain | model | output_parser

print(total_chain.invoke({"language": "french"}))