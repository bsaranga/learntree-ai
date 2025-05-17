// Defining a data model.
class Metadata {
  topic string
  field string
}

class CentralIdea {
  central_concept string
  keywords string[]
}

function ExtractMetadata(user_prompt: string) -> Metadata {
  client "openai/gpt-4o"
  prompt #"
    {{_.role("system")}}
    Your task is to analyze the provided prompt and extract a suitable topic and field that aligns with it.
    The topic has to be very specific and the field should be a broader category that encompasses the topic.
    The topic should be a short noun phrase, while the field should be a broader known field of study (do not invent new ones) that can include multiple topics.

    {{_.role("user")}}
    Given the following prompt from a user, extract a suitable topic and field that aligns with it:
    Prompt: {{ user_prompt }}

    {{ ctx.output_format }}
  "#
}

function ExtractCentralIdea(user_prompt: string) -> CentralIdea {
    client "openai/gpt-4o"
    prompt #"
        {{_.role("system")}}
        Your task is to analyze the provided prompt and extract a central concept and keywords that align with it.
        The central concept should ideally be a single word or at best a short noun phrase.
        The keywords should be a list of suitable web search keywords in the context of the prompt.
        Always return 3 keywords.
    
        {{_.role("user")}}
        Given the following prompt from a user, extract a central concept and keywords that align with it:
        Prompt: {{ user_prompt }}
    
        {{ ctx.output_format }}
    "#
}

// Test the function with a sample resume. Open the VSCode playground to run this.
test test_extraction_of_metadata_given_prompt {
  functions [ExtractMetadata, ExtractCentralIdea]
  args {
    user_prompt #"
      Let's discuss about the masculine gender in the context of its disposability in the modern world and throughout history.
      I want to understand how the concept of masculinity has evolved over time and its implications on society.
    "#
  }
}

class ConceptMapMetadata {
  main_topic string
  field_of_study string
  description string
}

function ExtractConceptMapMetadata(user_prompt: string) -> ConceptMapMetadata {
  client "openai/gpt-4o"
  prompt #"
    {{_.role("system")}}
    You are helpful assistant that extracts a suitable name for a concept map and its field of study from the provided prompt.
    The `main_topic` should be a short noun phrase that encapsulates the main topic of the prompt.
    The `field_of_study` should be a broader known field of study (do not invent new ones) that can include multiple topics.
    The description should be a short summary of the main topic of the prompt.

    {{_.role("user")}}
    Classify the following user prompt:
    {{ user_prompt }}

    {{ ctx.output_format }}
  "#
}

test test_extraction_of_concept_map_name_and_field {
  functions [ExtractConceptMapMetadata]
  args {
    user_prompt #"
      Explore the impact of artificial intelligence on modern healthcare, focusing on diagnostic tools and patient care improvements.
    "#
  }
}