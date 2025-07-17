from typing import List
from baml_py import BamlStream


async def collect_from_stream_list(stream: BamlStream[List[str], List[str]], callback):
    index = 0
    buffer = []
    async for item in stream:
        if len(item) == index + 1:
            if item[index - 1] != "" or item[index - 1] is not None:
                buffer.append(item[index - 1])
                callback(item[index - 1])
                index += 1
    if item[-1] not in buffer:
        buffer.append(item[-1])
        callback(item[-1])