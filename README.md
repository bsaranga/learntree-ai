# LearnTree AI

LearnTree AI generates concept maps with the help of LLMs using web search, and documents that you own.
It provides an interactive, human in the loop interface for quickly creating concept maps.

## What's more?

- It can convert concept maps to knowledge graphs:
    - Since concept maps are similar to graphs, the extraction of entities and relationships are easier compared to extraction from raw documents.

- Convert from knowledge graph to concept map:
    - A KG may not always be human comprehensible due to the number of nodes/edges, you can think of a concept map as a distilled version of KGs that a human can read to understand relationships between topics.

## To Do

[x] - Background service creation initiated (Started: 1/11/24, Ended: 1/11/24)
[] - Integrate dependency injection with main server
[] - Use dependency injection in the background worker service
[] - Create a common package of background jobs make those dispatchable from main server
