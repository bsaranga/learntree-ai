from dotenv import load_dotenv
from typing import List
from langchain_core.pydantic_v1 import BaseModel, Field
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

class Citation(BaseModel):
    snippet: str = Field(description="A snippet of text quoted from the explanation that you generated")
    Url: str = Field(description="The url of the source")

class Reference(BaseModel):
    title: str = Field(description="The title of the source")
    Url: str = Field(description="The url of the source")

class ResponseModel(BaseModel):
    explanation: str = Field(description="The explanation of the topic")
    citations: List[Citation] = Field(description="A list of citations")
    references: List[Reference] = Field(description="A list of references")
    
class SimpleResponse(BaseModel):
    explanation: str = Field(description="The explanation of the topic")
    
    
model = ChatOpenAI(model="gpt-4-1106-preview").with_structured_output(SimpleResponse, method='json_mode')

resp = model.invoke("Explain the concept of a black hole in the context of astrophysics and at the same time explain how a black hole relates to the concept of time. Context: A black hole is a region of spacetime where gravity is so strong that nothing—no particles or even electromagnetic radiation such as light—can escape from it. The theory of general relativity predicts that a sufficiently compact mass can deform spacetime to form a black hole. The boundary of the region from which no escape is possible is called the event horizon. Although the event horizon has an enormous effect on the fate and circumstances of an object crossing it, according to general relativity it has no locally detectable features. In many ways, a black hole acts like an ideal black body, as it reflects no light. Moreover, quantum field theory in curved spacetime predicts that event horizons emit Hawking radiation, with the same spectrum as a black body of a temperature inversely proportional to its mass. This temperature is on the order of billionths of a kelvin for black holes of stellar mass, making it effectively impossible to observe.")

print(resp)