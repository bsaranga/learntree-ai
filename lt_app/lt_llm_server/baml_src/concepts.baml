class Concept {
    name string
    @@stream.done
}

function ListSubConcepts(concept: string, field: string) -> Concept[] {
    client "openai/gpt-4o" // Set OPENAI_API_KEY to use this client.
    
    prompt #"
    {{_.role("system")}}
    You are an expert in the field of {{ field }}. And you are good at listing most relevant and important sub-concepts/topics given a topic/concept.
    You will obey these constraints:
    - You will only return concrete concepts/topics, not vague, abstract or categorical topics/concepts.
    
    {{_.role("user")}}
    List between 0-10 sub-concepts that are directly related to {{ concept }}, and that are part of the {{ field }} domain.

    A meaningful sub-concept is likely a specific concept that is:
    - a pre-requisite for understanding the main concept
    - a follow-up concept that builds on the main concept
    - a concept that is commonly used in conjunction with the main concept

    If meaningful related concepts can't be found, return an empty list.

    {{ ctx.output_format }}
  "#
}

test list_sub_concepts {
    functions [ListSubConcepts]
    args {
        concept "mona lisa"
        field "history"
    }
}