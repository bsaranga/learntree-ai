class ConceptMapMetadata {
  main_topic string
  field_of_study string
  description string
}

class CondensedMetadata {
  title string
  domains string[]
}

function ExtractCondensedMetadata(user_prompt: string) -> CondensedMetadata {
  client CustomGPT4_1
  prompt #"
    {{_.role("system")}}
    You are a helpful assistant that extracts a concise title and relevant domains from the provided user prompt.
    The `title` should be a short, descriptive title that captures the essence of the prompt.
    The `domains` should be a list of relevant fields or areas of study related to the prompt.

    {{_.role("user")}}
    Extract metadata from the following user prompt:
    {{ user_prompt }}

    {{ ctx.output_format }}
  "#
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

test test_extraction_of_condensed_metadata {
  functions [ExtractCondensedMetadata]
  args {
    user_prompt #"
      What was the impact of the discovery of complex numbers on the field of mathematics, particularly in relation to the development of quantum mechanics and electrical engineering?
    "#
  }
}