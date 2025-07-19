from typing import List
from baml_py import BamlStream


async def collect_from_stream_list(stream: BamlStream[List[str], List[str]], callback):
    """Collects the completed items from a streaming baml list and applies a callback function to each item."""
    index = 1
    buffer = []
    async for item in stream:
        if len(item) == index + 1:
            if item[index - 1] != "":
                buffer.append(item[index - 1])
                callback(item[index - 1])
                index += 1
    if item[-1] not in buffer:
        buffer.append(item[-1])
        callback(item[-1])