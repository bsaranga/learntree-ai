function InitializeConceptMap(name: string, field: string, prompt: string, num: int) -> string {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You're an expert of {{field}}, and you're tasked with generating the main concepts for a concept map named "{{name}}".
    You will be given a user prompt, to which you will respond with a concept map.
    
    {{_.role("user")}}
    User Prompt: ```{{prompt}}```
    
    Instructions:
    Based on the user prompt, and your knowledge of {{field}}, extract the most sensible root concept first,
    and then generate a list of 3 to {{num}} strongly related concepts that are relevant to the root concept.
    
    Finally, return the concepts in the following custom format:
    root concept⊕related concept 1⊕related concept 2⊕related concept 3⊕related concept 4⊕related concept 5⊕...
    
    Custom formatting guide:
    Each concept should be separated by the '⊕' symbol.
    
    Constraints:
    *Concepts should be short and concise.
    *All concepts should be nouns or noun phrases.
    *All concepts should be related to {{field}} and naturally be a part of {{name}}.
    *Strictly follow the custom formatting guide. 
    *Do not include any other information in the output.
  "#
}

test initialize_concept_map {
    functions [InitializeConceptMap]
    args {
        name "Origins of the Space Race"
        field "History"
        prompt "What led to the space race?"
        num 7
    }
}

function ListSubConcepts(concept: string, title: string, field: string, concept_hierarchy: string, bag_of_concepts: string) -> string {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You're an expert of {{field}} in the context of {{title}}, and you're tasked with expanding the concept of "{{concept}}" to several sub-concepts.
    By `expansion`, we mean that you need to list sub-concepts that are related to "{{concept}}".

    You will obey these constraints:
    - Concepts should be short and concise.
    - You will return concepts as compound nouns instead of phrases or sentences. Consider concepts as labels or entities. Follow examples below:
        i. if the concept is "Isaac Newton", you can list "Principia Mathematica", "Newton's Laws of Motion", etc as a sub-concepts, but not "Isaac Newton's Contributions to Physics", because:
            a. It is a sentence or phrase.
            b. It is categorical in nature and doesn't represent a concrete entity of concept.
    - Feel free to list between 0 to 10 sub-concepts following this rubric:
        a. List sub-concepts that are very closely related to {{concept}} in the context of {{title}} and {{field}}.
        b. List sub-concepts that could be distant to {{concept}} but related still within the context of {{field}}.
        c. If you can't list atleast 1 meaningful sub-concept related to {{concept}} and {{title}} within the context of {{field}}, return an empty list.
    - A majority of the concepts should be new and should not exist in the bag of concepts.
    
    {{_.role("user")}}
    The concept of interest (that is {{concept}}) has a conceptual hierarchy that can be used as a guide to determine relevancy of the new sub-concepts.
    
    This is the concept hierarchy:
    {{concept_hierarchy}}
    
    Here's a bag of concepts that we already have: {{bag_of_concepts}}
    
    Optionally if a concept that is related to "{{concept}}" is in the bag of concepts in a lexically similar form, use the same concept name from the bag without any changes.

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