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

function UserPromptInterpretation(user_prompt: string) -> string {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in understanding user intents and reading inbetween the lines.
        Given a user prompt, provide a concise re-interpretation that captures the underlying intent and focus of the user's request.

        {{_.role("user")}}
        User Prompt: `{{ user_prompt }}`

        {{ ctx.output_format }}
    "#
}

test test_user_prompt_interpretation_implicit_learning_goal {
  functions [UserPromptInterpretation]
  args {
    user_prompt #"
      I need to build a machine learning model that can predict customer churn.
    "#
  }
}

test test_user_prompt_interpretation_vague_exploration {
  functions [UserPromptInterpretation]
  args {
    user_prompt #"
      Tell me about climate change.
    "#
  }
}

test test_user_prompt_interpretation_complex_multi_part {
  functions [UserPromptInterpretation]
  args {
    user_prompt #"
      I'm a beginner programmer and I want to understand how websites work, from the browser to the server, including databases and APIs.
    "#
  }
}

function SelectRootNodesForExpansion(root_concepts: string[], user_prompt: string, interpretation: string) -> string[] {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in knowledge graphing and knowledge representation.
        Given a list of root concepts a, user prompt, and an interpretation of the prompt, select between 1 and 5 root concepts
        that are most relevant to the user's intent expressed in the prompt.

        Constraints:
        - Select only the most pertinent concepts that align closely with the user's intent.
        - Ensure diversity among the selected concepts to cover different aspects of the prompt.

        {{_.role("user")}}
        Root Concepts: `{{ root_concepts | join(", ") }}`
        User Prompt: `{{ user_prompt }}`
        Interpretation: `{{ interpretation }}`

        {{ ctx.output_format }}
    "#
}

test test_select_root_nodes_quantum_mechanics {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Wave-Particle Duality", "Quantum Entanglement", "Superposition", "Uncertainty Principle", "Quantum States", "Quantum Tunneling", "Quantum Decoherence"]
    user_prompt #"
      Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle.
    "#
    interpretation "The user wants a foundational introduction to quantum mechanics, focusing on four specific fundamental concepts that demonstrate the non-classical behavior of quantum systems."
  }
}

test test_select_root_nodes_specific_focus {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Photosynthesis", "Cellular Respiration", "DNA Replication", "Protein Synthesis", "Cell Division", "Evolution", "Ecosystems"]
    user_prompt #"
      How do plants convert sunlight into energy?
    "#
    interpretation "The user is specifically interested in understanding the photosynthesis process and how plants transform light energy into chemical energy."
  }
}

test test_select_root_nodes_economics {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Supply and Demand", "Market Equilibrium", "Opportunity Cost", "Inflation", "Fiscal Policy", "Monetary Policy", "Trade", "Labor Markets"]
    user_prompt #"
      Explain how markets determine prices and what factors influence supply and demand.
    "#
    interpretation "The user seeks to understand the fundamental market mechanisms of price determination, with emphasis on the factors that shift supply and demand curves."
  }
}

test test_select_root_nodes_programming {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Data Structures", "Algorithms", "Object-Oriented Programming", "Functional Programming", "Design Patterns", "Testing", "Version Control", "Databases"]
    user_prompt #"
      I want to learn about efficient data structures and algorithms for searching and sorting.
    "#
    interpretation "The user wants to understand computational efficiency, specifically focusing on data structures that optimize search and sort operations, and the algorithmic approaches for these operations."
  }
}

test test_select_root_nodes_broad_prompt {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Renaissance", "Enlightenment", "Industrial Revolution", "French Revolution", "World War I", "World War II", "Cold War", "Globalization"]
    user_prompt #"
      Trace the development of modern society from medieval times to present day.
    "#
    interpretation "The user seeks a comprehensive historical narrative covering major transformative periods that shaped modern civilization, from the end of the medieval period through to contemporary global society."
  }
}

test test_select_root_nodes_narrow_prompt {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Scales", "Chords", "Rhythm", "Harmony", "Melody", "Tempo", "Dynamics", "Musical Notation"]
    user_prompt #"
      How do I read sheet music notation?
    "#
    interpretation "The user wants to learn the fundamentals of reading written music, understanding the symbols, notation system, and how they represent musical elements."
  }
}

test test_select_root_nodes_minimal_list {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Machine Learning", "Deep Learning", "Neural Networks"]
    user_prompt #"
      What is deep learning and how does it differ from traditional machine learning?
    "#
    interpretation "The user wants a comparative understanding of deep learning versus traditional machine learning approaches, highlighting the key differences in methods, architectures, and capabilities."
  }
}

test test_select_root_nodes_interdisciplinary {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["Climate Systems", "Carbon Cycle", "Renewable Energy", "Environmental Policy", "Biodiversity", "Ocean Currents", "Atmospheric Physics", "Sustainability"]
    user_prompt #"
      How does climate change affect ocean ecosystems and what can we do about it?
    "#
    interpretation "The user seeks to understand the environmental impacts of climate change on marine ecosystems and is looking for both scientific understanding and actionable solutions, combining ecology, climate science, and policy considerations."
  }
}

test test_select_root_nodes_technical_depth {
  functions [SelectRootNodesForExpansion]
  args {
    root_concepts ["HTTP Protocol", "REST APIs", "GraphQL", "WebSockets", "Authentication", "Authorization", "Caching", "Load Balancing", "Microservices"]
    user_prompt #"
      I need to build a real-time API with authentication and proper caching strategies.
    "#
    interpretation "The user is planning to implement a production API system requiring real-time bidirectional communication, secure user authentication, and optimized caching for performance, indicating a need for technical implementation knowledge in these specific areas."
  }
}

function ExpandNodeWithContext(concept: string, interpretation: string) -> string[] {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in knowledge graphing and knowledge representation.
        Given a root concept and an interpretation of a user prompt, generate between 1 and 10 sub-concepts that further elaborate on the root concept.
        Use the interpretation to guide the relevance and focus of the sub-concepts generated.

        Constraints:
        - Short concept names only; avoid full sentences.
        - Each sub-concept must be directly related to and expand upon the root concept.
        - No clumping of similar concepts together; ensure each sub-concept is distinct.

        {{_.role("user")}}
        Root Concept: `{{ concept }}`
        Interpretation: `{{ interpretation }}`

        {{ ctx.output_format }}
    "#
}

test test_expand_node_with_context_quantum_mechanics {
  functions [ExpandNodeWithContext]
  args {
    concept "Wave-Particle Duality"
    interpretation "The user wants a foundational introduction to quantum mechanics, focusing on four specific fundamental concepts that demonstrate the non-classical behavior of quantum systems."
  }
}

test test_expand_node_with_context_api_development {
  functions [ExpandNodeWithContext]
  args {
    concept "WebSockets"
    interpretation "The user is planning to implement a production API system requiring real-time bidirectional communication, secure user authentication, and optimized caching for performance, indicating a need for technical implementation knowledge in these specific areas."
  }
}

test test_expand_node_with_context_photosynthesis {
  functions [ExpandNodeWithContext]
  args {
    concept "Photosynthesis"
    interpretation "The user is specifically interested in understanding the photosynthesis process and how plants transform light energy into chemical energy."
  }
}

function ExpandNode(concept: string) -> string[] {
  client "GPTOSS20b"
    prompt #"
        {{_.role("system")}}
        You are an expert in knowledge graphing and knowledge representation.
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