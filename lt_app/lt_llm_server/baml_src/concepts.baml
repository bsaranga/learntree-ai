class Concept {
    name string
    @@stream.done
}

function ListSubConcepts(concept: string, title: string, field: string, concept_hierarchy: string, bag_of_concepts: string) -> Concept[] {
    client "openai/gpt-4o" // Set OPENAI_API_KEY to use this client.
    
    prompt #"
    {{_.role("system")}}
    You are an expert in the field of {{ field }}. And you are good at giving the most relevant sub-concepts/topics given a topic/concept.
    
    You will obey these constraints:
    - You will only return concrete concepts/topics, NOT vague, abstract or categorical topics/concepts.
    - Concepts should be short and concise. They should NOT be sentences.
    
    {{_.role("user")}}
    You're an expert of {{field}} in the context of {{title}}, and you're tasked with expanding the concept of "{{concept}}" to several sub-concepts.
    
    By `expansion`, we mean that you need to list sub-concepts that are related to "{{concept}}"
    
    The concept of interest (that is {{concept}}) has a conceptual hierarchy that can be used as a guide to determine the direction in which the sub-concepts should be generated.
    
    Consider the progression of the conceptual hierarchy to determine if a broad concept is being expanded or a specific concept is being detailed.
    
    This is the concept hierarchy:
    {{concept_hierarchy}}
        
    Feel free to list between 0 to 10 sub-concepts following this rubric:
    a. DO NOT INVENT sub-concepts. For example, if the concept is "Isaac Newton", you can list "Principia Mathematica", "Newton's Laws of Motion", etc as a sub-concepts, but not "Isaac Newton's Contributions to Physics", because:
        i. It is not a real concept.
        ii. It is a categorical concept.
        iii. It is a sentence
    b. List sub-concepts that are very closely related to {{concept}} in the context of {{title}} and {{field}}.
    c. List sub-concepts that could be distant to {{concept}} but related still within the context of {{field}}.
    d. If you can't list atleast 1 meaningful sub-concept related to {{concept}} and {{title}} within the context of {{field}}, return an empty list.
    
    Here's a bag of concepts that we already have: {{bag_of_concepts}}
    
    Optionally if a concept that is related to {{concept}} is in the bag of concepts in a lexically similar form, use the same concept name from the bag without any changes.
    
    More Constraints:
    1. Keep concepts short. Avoid generating categorical or long-ambiguous concepts.
    2. Atleast 7/10 of the sub-concepts should be new and should not exist in the bag of concepts, while following the rubric above.

    {{ ctx.output_format }}
  "#
}

test list_sub_concepts {
    functions [ListSubConcepts]
    args {
        concept "kinetic energy"
        title "classical mechanics"
        field "physics"
        concept_hierarchy "motion -> work done -> energy"
        bag_of_concepts "potential energy, work done, force"
    }
}