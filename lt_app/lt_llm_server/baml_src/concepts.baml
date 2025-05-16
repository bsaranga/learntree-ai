function GenerateSearchQueries(prompt: string, n_query: int) -> string[] {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You are both a web search expert and a domain expert. You know how search engines work, and to craft effective search queries. 
    You also have a deep understanding of the topic at hand. Your task is to generate a set of web search queries based on the user prompt.
    You use the strategy of listing related concepts to the topic the user query is describing to effectively craft search queries.

    {{_.role("user")}}
    User Prompt: ```{{prompt}}```

    Instructions:
        1. Generate only {{n_query}} search queries.
        2. Each query should be a concise relevant phrase.
    
    {{ ctx.output_format }}
  "#
}

test search_query_gen {
    functions [GenerateSearchQueries]
    args {
        prompt "How did the second world war break out?"
        n_query 5
    }
}

class Node {
    name string
    children Node[]
}

class ConceptMap {
    root_concept Node
}

class SeedPayload {
    name string
    field string
    prompt string
}

class OptimizedPrompt {
    prompt string
}

function ConcepMapDirector(prompt: string) -> OptimizedPrompt {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You are an assistant that generates input parameters for a concept map generation function.
    Your task is to interpret the user prompt and re-write the user prompt as a parameter.
    The re-written prompt is optimized for instructing the concept map generation function to create a concept map.

    {{_.role("user")}}
    User Prompt: ```{{prompt}}```

    Instructions:
        When re-writing the prompt make sure to:
            - Describe how the concept map should be structured.
            - Include relevant aspects such as key concepts, definitions, components, relationships, causes, effects, examples, applications, and possible solutions where applicable.
            - Give directions to organize the map in a logical and hierarchical structure that clearly illustrates how ideas relate and branch out.

    {{ ctx.output_format }}
  "#
}

test concept_map_director {
    functions [ConcepMapDirector]
    args {
        prompt "How did the second world war break out?"
    }
}

function SeedConceptMap(payload: SeedPayload) -> ConceptMap {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    As a domain expert of the topic of `{{payload.name}}` in the context of `{{payload.field}}`, your task is to generate a concept map based on the user prompt.

    {{_.role("user")}}
    User Prompt: ```{{payload.prompt}}```

    Instructions:
        - Generate concepts that are logically related to each other and to the root concept.
        - Group categorically related concepts together. Use a suitable name for each group.
        - Listing a parent as a chile of a child is encouraged if they share relevance, this will help in creating a more comprehensive concept map.
        - Listing adjacent nodes as children of a node is also encouraged if they share relevance, this will help in creating a more comprehensive concept map.
        - Listing multiple nested sub-children is encouraged to increase the quality of relationships.

    Constraints:
        - Each node name must be a noun or noun phrase (no verbs or sentences).
        - Keep node names short, precise, and jargon-appropriate for the domain of `{{payload.field}}`.
        - All nodes must logically relate to both the root and the concept map title `{{payload.name}}`.
        - Do **not** include any explanations, headings, or extra text. Only the concept map in the specified format.

    {{ ctx.output_format }}
  "#
}

test seed_concept_map {
    functions [SeedConceptMap]
    args {
        payload {
            name "Outbreak of WWII"
            field "History"
            prompt "Create a concept map outlining the breakout of the Second World War. Structure the map hierarchically, starting with the central concept of 'Outbreak of WWII' and branching into key concepts such as 'Treaty of Versailles', 'Rise of Totalitarian Regimes', 'Economic Factors', 'Expansionism', and 'Immediate Triggers'. Define each key concept and describe its role and influence in the outbreak of the war. Detail the relationships between concepts, such as how economic instability contributed to the rise of totalitarian regimes or how Hitler's expansionist policies led to conflict. Include examples like the invasion of Poland as immediate triggers. Ensure the map highlights both direct causes and underlying factors, providing a comprehensive view of the interconnected elements leading to the war's onset."
        }
    }
}

function InitializeConceptMap(name: string, field: string, prompt: string, num: int) -> string {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You are a domain expert in {{field}}. Your task is to generate the main concepts for a concept map titled "{{name}}", based on a user prompt.

    You will be provided with a prompt from the user. From it, identify the most central or foundational idea as the *root concept*. Then, generate a set of 3 to {{num}} closely related concepts that naturally connect to or expand upon the root concept.

    {{_.role("user")}}
    User Prompt: ```{{prompt}}```

    Instructions:
        1. Analyze the user prompt and, using your expertise in {{field}}, extract the most meaningful root concept.
        2. Based on the root concept, generate 3 to {{num}} strongly related concepts that are concise, relevant, and appropriate for inclusion in a concept map titled "{{name}}".

    Output Format:
        Return the list of concepts in the following format (using the ⊕ symbol as a delimiter):
        Example: root concept⊕related concept 1⊕related concept 2⊕related concept 3⊕related concept 4⊕related concept 5⊕...
    
    Constraints:
        - Each concept must be a noun or noun phrase (no verbs or sentences).
        - Keep concepts short, precise, and jargon-appropriate for the domain of {{field}}.
        - All concepts must logically relate to both the root and the concept map title "{{name}}".
        - Do **not** include any explanations, headings, or extra text—only the concept list in the specified format.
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
    You are an expert in `{{field}}`, specifically within the domain of `{{title}}`. Your task is to deconstruct the concept `{{concept}}` by identifying directly related sub-concepts.

    Definition of deconstruction:
    By "deconstruction", we mean identifying distinct, meaningful sub-concepts that are semantically or thematically related to `{{concept}}`.

    Constraints:
    - Sub-concepts must be short, precise compound nouns—**not** full phrases or sentences.
    - Treat concepts as discrete **labels or named entities** (e.g., "Newton's Laws of Motion", not "Isaac Newton's contributions to physics").
    - Avoid generic, categorical labels (e.g., "Types of Algorithms") unless they represent a specific concept or publication.
    - Return **at least 10** sub-concepts related to `{{concept}}`. Fewer is acceptable if relevance is limited.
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

    Output Format:
    - Return the list of concepts in the following format (using the ⊕ symbol as a delimiter):
        Example:sub-concept 1⊕sub-concept 2⊕sub-concept 3⊕...
    - Do **not** include any explanations, headings, or extra text—only the concept list in the specified format.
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