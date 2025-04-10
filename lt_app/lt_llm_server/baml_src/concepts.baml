function ListSubConcepts(concept: string, title: string, field: string, concept_hierarchy: string, bag_of_concepts: string) -> string {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You're an expert of {{field}} in the context of {{title}}, and you're tasked with expanding the concept of "{{concept}}" to several sub-concepts.
    By `expansion`, we mean that you need to list sub-concepts that are related to "{{concept}}".

    You will obey these constraints:
    - You will only return concrete concepts/topics, NOT vague, abstract or categorical topics/concepts.
    - Concepts should be short and concise. They should NOT be sentences.
    - Feel free to list between 0 to 10 sub-concepts following this rubric:
        a. DO NOT INVENT sub-concepts. For example, if the concept is "Isaac Newton", you can list "Principia Mathematica", "Newton's Laws of Motion", etc as a sub-concepts, but not "Isaac Newton's Contributions to Physics", because:
            i. It is not a real concept.
            ii. It is a categorical concept.
            iii. It is a sentence
        b. List sub-concepts that are very closely related to {{concept}} in the context of {{title}} and {{field}}.
        c. List sub-concepts that could be distant to {{concept}} but related still within the context of {{field}}.
        d. If you can't list atleast 1 meaningful sub-concept related to {{concept}} and {{title}} within the context of {{field}}, return an empty list.
    - Atleast 7/10 of the sub-concepts should be new and should not exist in the bag of concepts, while following the rubric above.
    
    {{_.role("user")}}
    The concept of interest (that is {{concept}}) has a conceptual hierarchy that can be used as a guide to determine relevancy of the new sub-concepts.
    
    This is the concept hierarchy:
    {{concept_hierarchy}}
    
    Here's a bag of concepts that we already have: {{bag_of_concepts}}
    
    Optionally if a concept that is related to "{{concept}}"" is in the bag of concepts in a lexically similar form, use the same concept name from the bag without any changes.

    Return the concepts in the following custom format:
    sub-concept 1⊕sub-concept 2⊕sub-concept 3⊕sub-concept 4⊕sub-concept 5⊕...
    
    Custom formatting guide:
    Each concept should be separated by the '⊕' symbol.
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