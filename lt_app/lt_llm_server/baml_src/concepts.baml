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

function ConcepMapDirector(prompt: string) -> SeedPayload {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You are an assistant that generates input parameters for a concept map generation function.
    Your task is to interpret the user prompt and generate a set of parameters, including a re-written prompt.
    The re-written prompt is optimized for instructing the concept map generation function to create a concept map.

    {{_.role("user")}}
    User Prompt: ```{{prompt}}```

    Instructions:
        1. Generate a set of parameters for the concept map generation function.
        2. The parameters should include:
            - `name`: A title for the concept map.
            - `field`: The field or domain of the concept map.
            - `prompt`: A re-written prompt that is optimized for generating a concept map.
        3. When re-writing the prompt make sure to:
            - Highlight how the concept map should be structured.
            - Highlight which core concepts should be included, and expanded further.
            - Highlight the relationships between the concepts.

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
        - Listing a parent name as a child of a node is encouraged if they share relevance, this will help in creating a more comprehensive concept map.
        - Listing adjacent nodes as children of a node is also encouraged if they share relevance, this will help in creating a more comprehensive concept map.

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
            name "Causes of the Outbreak of World War II"
            field "History"
            prompt "Create a concept map detailing the causes of the outbreak of World War II. Begin with the main concept labeled 'Outbreak of World War II'. Connect this to core concepts such as 'Treaty of Versailles', 'Rise of Totalitarian Regimes', 'Economic Factors', 'Appeasement Policies', and 'Expansionist Aggressions'. Expand 'Treaty of Versailles' by linking to 'Economic Reparations' and 'German Grievances'. For 'Rise of Totalitarian Regimes', explore connections to 'Nazi Germany', 'Fascist Italy', and 'Imperial Japan'. Under 'Economic Factors', examine 'Great Depression' and 'Hyperinflation'. For 'Appeasement Policies', identify 'Munich Agreement' and 'Policy of Appeasement'. Finally, 'Expansionist Aggressions' should connect to specific events like 'Invasion of Poland' and 'Annexation of Czechoslovakia'. Highlight the interconnections and causal relationships between these concepts to illustrate how they collectively contributed to the start of World War II."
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