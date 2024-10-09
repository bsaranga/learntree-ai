from dotenv import load_dotenv
from langchain_community.vectorstores import chroma
from langchain_community.document_loaders import AsyncChromiumLoader

Chroma = chroma.Chroma
load_dotenv()

urls = ['https://physics.aps.org/articles/v16/s91',
        'https://www.energy.gov/science/doe-explainsthe-standard-model-particle-physics',
        'https://physics.info/standard/',
        'https://scienceready.com.au/pages/the-standard-model-of-matter',
        'https://en.wikipedia.org/wiki/Standard_Model',
        'https://www.iop.org/explore-physics/big-ideas-physics/standard-model',
        'https://en.wikibooks.org/wiki/A-level_Physics_(Advancing_Physics)/The_Standard_Model',
        'https://en.wikipedia.org/wiki/Lepton',
        'https://artofsmart.com.au/hsctogether/standard-model-of-matter-leptons/',
        'https://www.sciencealert.com/the-standard-model']

loader = AsyncChromiumLoader(urls[:3])
transformed_docs = loader.load()
print('Done')