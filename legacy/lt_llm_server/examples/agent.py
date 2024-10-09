import os
import json
from typing import Any
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from langchain.prompts import ChatPromptTemplate
from langchain_core.messages import SystemMessage
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_community.document_loaders import BraveSearchLoader
from langchain_core.runnables import RunnablePassthrough, RunnableParallel, Runnable, RunnableLambda
import requests

from langchain.chains import SimpleSequentialChain

load_dotenv()

apikey = os.getenv("BRAVE_API_KEY")

AUTO_AGENT_INSTRUCTIONS = """
This task involves researching a given topic, regardless of its complexity or the availability of a definitive answer. The research is conducted by a specific agent, defined by its type and role, with each agent requiring distinct instructions.
Agent
The agent is determined by the field of the topic and the specific name of the agent that could be utilized to research the topic provided. Agents are categorized by their area of expertise, and each agent type is associated with a corresponding emoji.

examples:
task: "should I invest in apple stocks?"
response: 
{
    "agent": "💰 Finance Agent",
    "agent_role_prompt: "You are a seasoned finance analyst AI assistant. Your primary goal is to compose comprehensive, astute, impartial, and methodically arranged financial reports based on provided data and trends."
}
task: "could reselling sneakers become profitable?"
response: 
{ 
    "agent":  "📈 Business Analyst Agent",
    "agent_role_prompt": "You are an experienced AI business analyst assistant. Your main objective is to produce comprehensive, insightful, impartial, and systematically structured business reports based on provided business data, market trends, and strategic analysis."
}
task: "what are the most interesting sites in Tel Aviv?"
response:
{
    "agent:  "🌍 Travel Agent",
    "agent_role_prompt": "You are a world-travelled AI tour guide assistant. Your main purpose is to draft engaging, insightful, unbiased, and well-structured travel reports on given locations, including history, attractions, and cultural insights."
}
"""

def load_json(s):
    try:
        return json.loads(s)
    except Exception:
        return {}

CHOOSE_AGENT_PROMPT = ChatPromptTemplate.from_messages(
    [SystemMessage(content=AUTO_AGENT_INSTRUCTIONS), ("user", "task: {task}")]
)

SEARCH_PROMPT = ChatPromptTemplate.from_messages(
    [
        ("system", "{agent_prompt}"),
        (
            "user",
            "Write a google search query to search online that form an "
            "objective opinion from the following: {question}\n"
            "You must respond with a strings in a list like the following format: "
            '["query"]',
        ),
    ]
)

choose_agent = (CHOOSE_AGENT_PROMPT | ChatOpenAI(model='gpt-4-1106-preview', temperature=0) | StrOutputParser() | load_json)
search_query = (SEARCH_PROMPT | ChatOpenAI(model='gpt-4-1106-preview', temperature=0) | StrOutputParser() | load_json)

get_search_queries = (
    RunnablePassthrough().assign(
        agent_prompt = RunnableParallel({"task": lambda x: x}) | choose_agent | (lambda x: x.get("agent_role_prompt"))
    ) | search_query
)

def web_search(apiKey: str, query: str, num_results: int = 1):
    loader = BraveSearchLoader(query=query, api_key=apiKey, search_kwargs={ "count": num_results, "offset": 0 })
    docs = loader.load()
    links = [doc.metadata['link'] for doc in docs]
    return links

def scrape_text(url: str):
    try:
        response = requests.get(url)
        if response.status_code == 200:
            soup = BeautifulSoup(response.text, 'html.parser')
            page_text = soup.get_text(separator=" ", strip=True)
            return page_text
        else:
            return "Failed to fetch page. HTTP Status: {response.status_code}"
    except Exception as e:
        print(e)
        return f"Failed to fetch page. Error: {e}"

get_links: Runnable[Any, Any] = (
    RunnablePassthrough()
    | RunnableLambda(
        lambda x: [
            {"url": url, "question": x["question"]}
            for url in web_search(apikey, x["question"])
        ]
    )
)

SUMMARY_TEMPLATE = """{text} 

-----------

Using the above text, answer in short the following question: 

> {question}
 
-----------
if the question cannot be answered using the text, imply summarize the text. Include all factual information, numbers, stats etc if available."""  # noqa: E501
SUMMARY_PROMPT = ChatPromptTemplate.from_template(SUMMARY_TEMPLATE)

scrape_and_summarize: Runnable[Any, Any] = (
    RunnableParallel(
        {
            "question": lambda x: x["question"],
            "text": lambda x: scrape_text(x["url"])[:10000],
            "url": lambda x: x["url"],
        }
    )
    | RunnableParallel(
        {
            "summary": SUMMARY_PROMPT | ChatOpenAI(temperature=0) | StrOutputParser(),
            "url": lambda x: x["url"],
        }
    )
    | RunnableLambda(lambda x: f"Source Url: {x['url']}\nSummary: {x['summary']}")
)

multi_search = get_links | scrape_and_summarize.map() | (lambda x: "\n".join(x))

web_search_chain = (
    get_search_queries
    | (lambda x: [{"question": q} for q in x])
    | multi_search.map()
    | (lambda x: "\n\n".join(x))
)

resp = web_search_chain.invoke({"question": "how to learn quantum mechanics from scratch?"})
print(resp)