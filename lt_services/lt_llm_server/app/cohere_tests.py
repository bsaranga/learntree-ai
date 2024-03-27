from dotenv import load_dotenv
from customized_models.cohere import ChatCohere
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_community.retrievers import CohereRagRetriever

load_dotenv()

template = """Explain {topic} in the context of {field}. Format any equation has LaTeX markup and put them between $ characters."""

##chain = ChatPromptTemplate.from_template(template) | ChatCohere(model="command-r", temperature=0.1, connectors=[{"id": "web-search"}]) | StrOutputParser()

##response = chain.invoke({"topic": "angular momentum", "field": "theoretical physics"})

##print(response)

model = ChatCohere(model="command-r", temperature=0.1, connectors=[{"id": "web-search"}])

rag = CohereRagRetriever(llm=model)

def _pretty_print(docs):
    all_meta_data = []
    for doc in docs:
        all_meta_data.append(doc.metadata)
        #print("\n\n" + doc.page_content)
        #print("\n\n" + "-" * 30 + "\n\n")
    return all_meta_data[:-1]
        
docs = _pretty_print(rag.get_relevant_documents("In 10 words explain angular momentum in the context of theoretical physics"))
print(docs)