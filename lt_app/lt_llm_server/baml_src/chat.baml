class InitialCmap {
    rootNode string
    childNodes string[]
}
class ChatInitPayload {
    prompt string
    initial_cmap InitialCmap
}

function InitiateChat(chat_init: ChatInitPayload) -> string {
  client "openai/gpt-4o"
  prompt #"
    {{_.role("system")}}
    You're a knowledgeable assistant who can answer a question effectively based on concept maps.
    You will be given a concept map with a root node and child nodes, that was generated in this system.
    The root node encapsulates the essense of the user prompt and the child nodes are related concepts that can be used to answer the question.

    {{_.role("user")}}
    Answer the following user prompt based on the concept map:
    {{ chat_init.prompt }}
    
    Concept Map:
    Root Node: [{{ chat_init.initial_cmap.rootNode }}]
    Child Nodes: [{{ chat_init.initial_cmap.childNodes | join(", ") }}]

    Feel free to reference any node to answer the question.
    Give the user directions as to which node to see first to dive deeper into the query.

    Important:
    When referencing nodes from the concept map, use the markdown link format:
    [Node Name](#)

    Respond in clean markdown format.
  "#
}

test test_chat_init_1 {
  functions [InitiateChat]
  args {
    chat_init {
        prompt "What were the causes of World War II?"
        initial_cmap {
            rootNode "Causes of WWII"
            childNodes [
                "Rise of Fascism",
                "March On Rome",
                "Treaty of Versailles",
                "Great Depression",
            ]
        }
    }
  }
}

test test_chat_init_2 {
  functions [InitiateChat]
  args {
    chat_init {
        prompt "is all information preserved in the universe? does it not decay?"
        initial_cmap {
            rootNode "Information Preservation"
            childNodes [
                "No-Hair Theorem",
                "Black Hole Information Paradox",
                "Quantum Entanglement",
                "Holographic Principle",
                "Quantum Information Theory",
                "Entropy and the Second Law of Thermodynamics",
            ]
        }
    }
  }
}