// BAML functions for streaming conversation responses

class Message {
    role string @description("The role of the message sender: 'user' or 'assistant'")
    content string @description("The content of the message")
}

class SubGraphContext {
    relevant_concepts string[] @description("Concepts from the knowledge graph relevant to the current context")
    field_tags string[] @description("Fields/disciplines the knowledge graph belongs to")
}

class NodeContext {
    peek_description string? @description("A brief description of the concept from the peek function")
    parent_nodes string[] @description("Names of parent concepts (broader topics)")
    child_nodes string[] @description("Names of child concepts (sub-topics)")
    neighbors string[] @description("Names of related concepts (siblings)")
}

class RootConversationInput {
    llm_context string @description("Relevant context extracted from web search results to aid the conversation")
    user_prompt string @description("The original user prompt that created the concept graph")
    subgraph_context SubGraphContext @description("Relevant subset of the knowledge graph for context")
    conversation_history Message[] @description("Previous messages in the conversation")
    current_message string? @description("The current user message to respond to (if any)")
}

class NodeConversationInput {
    node_name string @description("The name of the concept node")
    node_context NodeContext @description("Context about the node and its relationships")
    user_message string @description("The user's message about this concept")
    conversation_history Message[] @description("Previous messages in this node's conversation")
}

function RootConversationResponse(input: RootConversationInput) -> string {
  client "GPTOSS120b"
    prompt #"
        {{_.role("system")}}
        You are a highly knowledgeable assistant in the following fields:
        {{ input.subgraph_context.field_tags | join(", ") }}

        Here's the user's initial ask, consider this the north star of this conversation: "{{ input.user_prompt }}"

        Here's a set of foundational concept nodes that was generated for the knowledge graph relevant to this conversation (feel free to mention these concepts in the response):
        {% for concept in input.subgraph_context.relevant_concepts %}
        - {{ concept }}
        {% endfor %}

        Guidelines:
        - When referring to the foundational concepts, format them with <<>> (e.g., <<Concept Name>>)
        - Keep the responses concise but informative, do not be overly verbose

        {% if input.conversation_history %}
        {{_.role("user")}}
        Previous conversation:
        {% for msg in input.conversation_history %}
        {{ msg.role }}: {{ msg.content }}
        {% endfor %}
        {% endif %}

        {% if input.llm_context %}
        {{_.role("user")}}
        Here is some additional context from web search results to help with your response:
        {{ input.llm_context }}
        {% endif %}

        {% if input.current_message %}
        {{_.role("user")}}
        {{ input.current_message }}
        {% else %}
        Write an introductory response to the user's initial prompt. Use the context and foundational concepts in your response.
        {% endif %}
    "#
}

test test_root_conversation_intro {
  functions [RootConversationResponse]
  args {
    input {
      user_prompt "Teach me about machine learning"
      subgraph_context {
        relevant_concepts ["Supervised Learning", "Unsupervised Learning", "Neural Networks", "Feature Engineering", "Model Evaluation"]
        field_tags ["Computer Science", "Artificial Intelligence", "Statistics", "Data Science"]
      }
      conversation_history []
    }
  }
}

test test_root_conversation_with_history {
  functions [RootConversationResponse]
  args {
    input {
      user_prompt "Teach me about machine learning"
      subgraph_context {
        relevant_concepts ["Supervised Learning", "Unsupervised Learning", "Neural Networks", "Feature Engineering", "Model Evaluation"]
        field_tags ["Computer Science", "Artificial Intelligence", "Statistics", "Data Science"]
      }
      conversation_history [
        { role "assistant", content "Machine learning is a fascinating field that teaches computers to learn from data..." },
        { role "user", content "Tell me more about neural networks" }
      ]
      current_message "How do they compare to traditional algorithms?"
    }
  }
}

function NodeConversationResponse(input: NodeConversationInput) -> string {
  client "GPTOSS120b"
    prompt #"
        {{_.role("system")}}
        You are helping a user understand the concept "{{ input.node_name }}" in depth.

        ## This Concept
        {% if input.node_context.peek_description %}
        Description: {{ input.node_context.peek_description }}
        {% endif %}

        ## Related Concepts
        {% if input.node_context.parent_nodes %}
        Parent concepts (broader topics): {{ input.node_context.parent_nodes | join(", ") }}
        {% endif %}
        {% if input.node_context.child_nodes %}
        Sub-concepts (more specific): {{ input.node_context.child_nodes | join(", ") }}
        {% endif %}
        {% if input.node_context.neighbors %}
        Related concepts: {{ input.node_context.neighbors | join(", ") }}
        {% endif %}

        Guidelines:
        - Focus your answers on "{{ input.node_name }}" and closely related concepts
        - Reference parent/child concepts when explaining hierarchies or relationships
        - Provide examples and applications specific to this concept
        - If the user asks about unrelated topics, suggest they explore the root conversation or relevant node
        - Keep responses focused, informative, and engaging

        {% if input.conversation_history %}
        ## Previous Messages
        {% for msg in input.conversation_history %}
        {{ msg.role }}: {{ msg.content }}
        {% endfor %}
        {% endif %}

        {{_.role("user")}}
        {{ input.user_message }}
    "#
}

test test_node_conversation {
  functions [NodeConversationResponse]
  args {
    input {
      node_name "Neural Networks"
      node_context {
        peek_description "A computational model inspired by the human brain, consisting of interconnected nodes that process and transmit information."
        parent_nodes ["Machine Learning", "Deep Learning"]
        child_nodes ["Convolutional Neural Networks", "Recurrent Neural Networks", "Transformers"]
        neighbors ["Support Vector Machines", "Decision Trees"]
      }
      user_message "What makes neural networks different from traditional algorithms?"
      conversation_history []
    }
  }
}

test test_node_conversation_with_history {
  functions [NodeConversationResponse]
  args {
    input {
      node_name "Quantum Entanglement"
      node_context {
        peek_description "A quantum phenomenon where particles become interconnected and the state of one instantly affects the other, regardless of distance."
        parent_nodes ["Quantum Mechanics"]
        child_nodes ["Bell's Theorem", "Quantum Teleportation"]
        neighbors ["Superposition", "Wave-Particle Duality"]
      }
      user_message "Can this be used for faster-than-light communication?"
      conversation_history [
        { role "user", content "Explain quantum entanglement to me" },
        { role "assistant", content "Quantum entanglement is one of the most fascinating phenomena in quantum physics..." }
      ]
    }
  }
}
