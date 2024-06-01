## Decisions of framework choice

Since most of the code that deals with LLMs and other data-sources will be written in Python with the help of Langchain, we will use FastAPI to build the web application that hosts other functionality that includes the LLM API calls.

Even though FastAPI has less performance than ASPNETCORE, we intend to have less moving parts in the overall application, for easy maintenance and deployment.

## Goals

1. The web application should be horizontally scalable.
2. Use hyper-text driven application architecture to keep the implementation lightweight and simple.