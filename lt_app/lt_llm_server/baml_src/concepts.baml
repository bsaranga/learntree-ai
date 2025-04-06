function ListSubConcepts(concept: string, field: string) -> string[] {
    client "openai/gpt-4o" // Set OPENAI_API_KEY to use this client.
    
    prompt #"
    {{_.role("system")}}
    You are an expert in the field of {{ field }}. And you know how to find the most relevant and important sub-concepts given a topic/concept.
    You will obey these constraints:
    - You will only return concrete concepts/topics, not vague or abstract ideas.
    - You will not return categorical or general concepts.
    
    {{_.role("user")}}
    List 10 sub-concepts that are directly related to {{ concept }}, and that are part of the {{ field }} domain.

    {{ ctx.output_format }}
  "#
}

test list_sub_concepts {
    functions [ListSubConcepts]
    args {
        concept "carbohydrate metabolism"
        field "biochemistry"
    }
}