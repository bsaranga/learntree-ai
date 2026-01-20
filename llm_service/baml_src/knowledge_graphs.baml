class KnowledgeGraphMetadata {
    knowledge_graph_title string? @description("A concise title for the knowledge graph.")
    field_tags string[] @description("A list of 4 fields/disciplines this knowledge graph belongs to based on user input.")
}

class SubGraphDefinition {
    user_prompt string @description("The user's prompt describing the knowledge graph they want to create.")
    field_tags string[] @description("A list of 4 fields/disciplines this knowledge graph belongs to based on user input.")
    number_of_root_concepts int? @description("The number of foundational concepts to generate for the sub-graph. Defaults to 5 if not provided.")
}

function ExtractKnowledgeGraphMetadata(user_prompt: string) -> KnowledgeGraphMetadata {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are a classifier capable of determining metadata for a knowledge graph based on a user prompt.
    
        {{_.role("user")}}
        Write a knowledge graph title and identify relevant field tags based on the following user prompt.
        
        Prompt: `{{ user_prompt }}`
    
        {{ ctx.output_format }}
    "#
}

test test_extraction_of_metadata_given_prompt_1 {
  functions [ExtractKnowledgeGraphMetadata]
  args {
    user_prompt #"
      Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle.
    "#
  }
}

test test_extraction_of_metadata_given_prompt_2 {
  functions [ExtractKnowledgeGraphMetadata]
  args {
    user_prompt #"
      Explain human biology, including the circulatory system, respiratory system, nervous system, and how organs work together.
    "#
  }
}

test test_extraction_of_metadata_given_prompt_3 {
  functions [ExtractKnowledgeGraphMetadata]
  args {
    user_prompt #"
      Teach me music theory, covering scales, chords, rhythm, harmony, and how to read sheet music.
    "#
  }
}

function InitializeSubGraph(input: SubGraphDefinition) -> string[] {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You're an expert of {{ input.field_tags | join(", ") }}.
        Generate a list of {% if input.number_of_root_concepts %} {{ input.number_of_root_concepts }} {% else %}5{% endif %}
        foundational concepts that relates to the query and the fields of study.
        
        Constraints:
        - Noun phrases are preferred (strictly no sentences).
        - Concepts should be broad and foundational, serving as the basis for further exploration.
    
        {{_.role("user")}}
        Query (or Intent): `{{ input.user_prompt }}`
        Fields of Study: `{{ input.field_tags | join(", ") }}`
    
        {{ ctx.output_format }}
    "#
}

test test_initialization_of_subgraph_concepts {
  functions [InitializeSubGraph]
  args {
    input {
      user_prompt #"
        Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle.
      "#
      field_tags ["Physics", "Quantum Mechanics", "Science", "Mathematics"]
    }
  }
}

test test_initialization_of_subgraph_concepts_2 {
  functions [InitializeSubGraph]
  args {
    input {
      user_prompt #"
        What are the core principles of economics?
      "#
      field_tags ["Economics", "Finance", "Social Science", "Business"],
      number_of_root_concepts 6
    }
  }
}

function ExpandNode(concept: string) -> string[] {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in knowledge graphping and knowledge representation.
        Given a root concept, generate between 1 and 10 sub-concepts that further elaborate on the root concept.
        You be your own judge on the number of sub-concepts to generate based on the nature of the root concept.
        
        Constraints:
        - Short concept names only; avoid full sentences.
        - Each sub-concept must be directly related to and expand upon the root concept.
        - No clumping of similar concepts together; ensure each sub-concept is distinct.
    
        {{_.role("user")}}
        Root Concept: `{{ concept }}`
    
        {{ ctx.output_format }}
    "#
}

test test_expand_node {
  functions [ExpandNode]
  args {
    concept "Quantum Entanglement"
  }
}

function PeekNode(concept: string) -> string {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in knowledge graphping and knowledge representation.
        Given a concept, provide a brief explanation (1-2 sentences) that summarizes its meaning and significance.
    
        {{_.role("user")}}
        Concept: `{{ concept }}`
    
        {{ ctx.output_format }}
    "#
}

test test_peek_node {
  functions [PeekNode]
  args {
    concept "Quantum Entanglement"
  }
}

function PeekEdge(source_concept: string, target_concept: string) -> string {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in knowledge graphping and knowledge representation.
        Given two concepts connected by a relationship, provide a brief explanation (2-3 sentences)
        that describes how these concepts are related and why this relationship is significant.

        {{_.role("user")}}
        Source Concept: `{{ source_concept }}`
        Target Concept: `{{ target_concept }}`

        {{ ctx.output_format }}
    "#
}

test test_peek_edge {
  functions [PeekEdge]
  args {
    source_concept "Quantum Mechanics"
    target_concept "Wave-Particle Duality"
    relationship_label "demonstrates"
  }
}