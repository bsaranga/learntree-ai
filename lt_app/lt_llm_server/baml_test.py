from baml_client import b
from baml_py import Collector

collector = Collector(name="test_collector")

def stream_resp(concept, field):
    stream = b.stream.ListSubConcepts(concept=concept, field=field, baml_options={
        "collector": collector,
    })
    
    cache = []
    for item in stream:
        if len(item) > len(cache):
            print(item[-1].name)
        cache = item
    
    print(collector.usage)

stream_resp("momentum", "physics")