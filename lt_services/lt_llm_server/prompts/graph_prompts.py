from langchain.prompts import ChatPromptTemplate

relationshipPrompt = ChatPromptTemplate.from_template(
    """
    Explain the conceptual relationship between {source} and {target} with respect to the field of {field}. 
    Do not repeat the field in the response.
    Limit the response to 35 words or less.
    In your response enclose any concept, topic, or entity with underscores.
    """
)

definitionPrompt = ChatPromptTemplate.from_template(
    """
    Write a short defintion for {subtopic} in the context of {field}.
    Align the definition to {parentTopic} so that it conceptually relates to it.
    Limit the response to 35 words or less. Start the sentence with '{subtopic}'
    """
)

definitionAligedToListPrompt = ChatPromptTemplate.from_template(
    """
    Write a short defintion for {subtopic} in the context of {field}.
    Align the definition to atleast one of the topics below that shares
    a conceptual link:
    topics: [{relatedTopics}]
    
    Limit the response to 35 words or less. 
    Start the sentence with '{subtopic}'.
    Don't repeat the given list of topics.
    """
)