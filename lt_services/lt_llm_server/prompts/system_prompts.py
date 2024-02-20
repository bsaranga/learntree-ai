from langchain.prompts.chat import SystemMessagePromptTemplate

system_message = SystemMessagePromptTemplate.from_template("""you are a helpful assistant that return lists of topics that belong 
                                                           to a particular field as comma separated values (CSV) only. 
                                                           do not return any other formats.
                                                           """)