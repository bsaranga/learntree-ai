import zmq
from langchain.chat_models import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from models.constituent_topics_request import ConstituentTopicsRequest


def fetch_constituent_topics(socket: zmq.Socket, request: ConstituentTopicsRequest):
    model = ChatOpenAI(model="gpt-4-1106-preview", temperature=0.1)
    prompt_template: str = ("For the topic {topic} in the field of {field}, give a list of 1 to 15 "
                            + "fundamental constituent topics as comma separated values.")
    prompt = ChatPromptTemplate.from_template(prompt_template)
    chain = prompt | model

    buffer = ""
    for s in chain.stream({"topic": request.topic, "field": request.field}):
        buffer += s.content
        if buffer.strip().split(",").__len__() > 1:
            for word in buffer.strip().split(","):
                socket.send_string(word)
            buffer = ""
