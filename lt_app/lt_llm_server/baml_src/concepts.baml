class Concept {
    name string
    @@stream.done
}

function ListSubConcepts(concept: string, field: string, hierarchy: string[]) -> Concept[] {
    client "openai/gpt-4o" // Set OPENAI_API_KEY to use this client.
    
    prompt #"
    {{_.role("system")}}
    You are an expert in the field of {{ field }}. And you are good at giving the most relevant sub-concepts/topics given a topic/concept.
    
    You will obey these constraints:
    - You will only return concrete concepts/topics, NOT vague, abstract or categorical topics/concepts.
    - Concepts should be short and concise. They should NOT be sentences.
    
    {{_.role("user")}}
    List between 0-10 sub-concepts that are directly related to {{ concept }}, and that are part of the {{ field }} domain.

    Note that "{{concept}}" is part of the following hierarchy:
    {%for x in hierarchy%}
        - {{x}}
    {% endfor %}
        - {{concept}}

    A meaningful sub-concept is a specific concept that is:
    - a pre-requisite for understanding the main concept "{{concept}}" with respect to the hierarchy
    - a follow-up concept that builds on the main concept "{{concept}}" with respect to the hierarchy
    - a concept that is commonly used in conjunction with the main concept "{{concept}}" with respect to the hierarchy

    If meaningful related concepts can't be found, return an empty list.

    {{ ctx.output_format }}
  "#
}

test list_sub_concepts {
    functions [ListSubConcepts]
    args {
        concept "kinetic energy"
        field "physics"
        hierarchy ["motion", "work done", "energy"]
    }
}