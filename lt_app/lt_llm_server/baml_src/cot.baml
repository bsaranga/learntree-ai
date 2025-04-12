class QAPair {
  question string
  answer string
}

function ExtractChainOfThought(user_prompt: string) -> QAPair[] {
  client "openai/gpt-4o"
    prompt #"
        {{_.role("system")}}
        Your task is to analyze the user prompt, by answering the following questions.
    
        {{_.role("user")}}
        Prompt: {{ user_prompt }}

        Answer the following questions that you would ask yourself if you were to make a concept map:
        1. What is the central concept of the prompt?
        2. Which concepts would you think are fundamental to understand the central concept?
        3. What are the relationships between these concepts and the central concept?
    
        {{ ctx.output_format }}
    "#
}

test test_extraction_of_metadata_given_prompt {
  functions [ExtractChainOfThought]
  args {
    user_prompt #"
      Let's discuss about the masculine gender in the context of its disposability in the modern world and throughout history.
      I want to understand how the concept of masculinity has evolved over time and its implications on society.
    "#
  }
}