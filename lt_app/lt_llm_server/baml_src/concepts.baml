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
    You are an expert in `{{field}}`, specifically within the domain of `{{title}}`. Your task is to expand the concept `{{concept}}` by identifying several directly related sub-concepts.

    Definition of expansion:
    By "expansion", we mean identifying distinct, meaningful sub-concepts that are semantically or thematically connected to `{{concept}}`.

    Constraints:
    - Sub-concepts must be short, precise compound nouns—**not** full phrases or sentences.
    - Treat concepts as discrete **labels or named entities** (e.g., "Newton's Laws of Motion", not "Isaac Newton's contributions to physics").
    - Avoid generic, categorical labels (e.g., "Types of Algorithms") unless they represent a specific concept or publication.
    - Return **between 0 and 10** sub-concepts. Fewer is acceptable if relevance is limited.
    - If no meaningful sub-concepts can be found within the given context, return an empty list.

    {{_.role("user")}}
    The concept `{{concept}}` is a leaf node in the following conceptual hierarchy, which defines its broader context:

    **Concept Hierarchy:**
    {{concept_hierarchy}}

    Here is a list of concepts already present in the overall concept map:

    **Bag of Existing Concepts:**
    {{bag_of_concepts}}

    Instructions:
    - For each sub-concept you return:
    - If it already exists in the bag of concepts in a **lexically similar form**, reuse the exact spelling from the bag.
    - Do not create alternate or modified forms of concepts already in the bag.
    - Aim for a 50/50 balance between:
    - Concepts that already exist in the bag.
    - Newly generated, highly relevant sub-concepts (i.e., those not found in the bag).
    - Do not invent new concepts simply for novelty—relevance within `{{field}}` and `{{title}}` is critical.

    **Formatting Guide:**
    - Separate sub-concepts using the `⊕` symbol.
    - Example: `sub-concept 1⊕sub-concept 2⊕sub-concept 3⊕...`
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