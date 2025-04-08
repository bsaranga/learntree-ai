from typing import List
from baml_client import b
from baml_py import Collector

collector = Collector(name="test_collector")

def stream_resp(concept: str, field: str, hierarchy: List[str]):
    stream = b.stream.ListSubConcepts(concept=concept, field=field, hierarchy=hierarchy, baml_options={
        "collector": collector,
    })
    
    cache = []
    for item in stream:
        if len(item) > len(cache):
            print(item[-1].name)
        cache = item
    
    print(collector.usage)

stream_resp("momentum", "physics", ["newton's laws of motion", "force", "acceleration"])