from dotenv import load_dotenv
from langchain_community.retrievers.you import YouRetriever
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser, XMLOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_core.prompts import ChatPromptTemplate
from langchain_anthropic import ChatAnthropic
from langchain.retrievers.document_compressors import CohereRerank
from langchain.retrievers import ContextualCompressionRetriever

load_dotenv()

# set up retriever, limit sources to one
retriever = YouRetriever(num_web_results=10, endpoint_type="search")

# set up model
model = ChatOpenAI(model="gpt-4-1106-preview")
#model = ChatAnthropic(temperature=0, model_name='claude-3-opus-20240229', max_tokens=4096,)

# set up output parser
output_parser = JsonOutputParser()

prompt = ChatPromptTemplate.from_template(
    """
    Based on the context, explain {topic} with respect to {field}, and at the same time explain how {topic} relates to {parentTopic}.
    
    Structure the response as JSON following the format below:
    IMPORTANT: Snippets in citations should be quoted from the explanation that you generated. They should match what's in the explanation.
    {{
        explanation: 'the explanation of the topic...',
        citations: [
            {{
                snippet: 'a snippet of text quoted from the explanation that you generated',
                Url: 'the url of the source'
            }},
            {{
                snippet: 'a snippet of text quoted from the explanation that you generated',
                Url: 'the url of the source'
            }},...
        ],
        references: [
            {{
                title: 'the title of the source',
                Url: 'the url of the source'
            }},
            {{
                title: 'the title of the source',
                Url: 'the url of the source'
            }},...
        ]
    }}
    
    
    Context: {context}
    """
)

def format_docs(docs):
    return "\n\n".join(f"description: [{doc.page_content.replace('[', '\\[').replace(']', '\\]').replace('{', '\\{').replace('}', '\\}')}],\nurl:[{doc.metadata['url'].replace('[', '\\[').replace(']', '\\]').replace('{', '\\{').replace('}', '\\}')}]" for doc in docs)

compression_retreiver = ContextualCompressionRetriever(base_compressor=CohereRerank(top_n=5), base_retriever=retriever)

YouSearchChain = (
    RunnablePassthrough.assign(context=(lambda x: f"explain {x["topic"]} related to {x["parentTopic"]} and {x["field"]}") | compression_retreiver | format_docs)
    | prompt
    | model
    | output_parser
)