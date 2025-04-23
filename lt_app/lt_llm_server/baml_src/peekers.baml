class Peek {
    snippet string
}

class NodePeekRequestPayload {
    field string
    topic string
    path string[]
}

class EdgePeekRequestPayload {
    field string
    node_1 string
    node_2 string
    node_1_path string[]
    node_2_path string[]
}

function NodePeek(node_peek: NodePeekRequestPayload) -> Peek {
  client "openai/gpt-4o"
  prompt #"
    {{_.role("system")}}
    You're a knowledgeable assistant who can summarize a topic to a very short snippet given the field of study, and other related concepts as context.

    {{_.role("user")}}
    Write a summarized snippet for "{{ node_peek.topic }}"" making sure it's about 50 words of length.
    Context: "{{ node_peek.topic }}" is a part of the field of "{{ node_peek.field }}".

    Also it has a the following relationships (arrow means it is related):
    {{ node_peek.path | join(" -> ") }}

    {{ ctx.output_format }}
  "#
}

function EdgePeek(edge_peek: EdgePeekRequestPayload) -> Peek {
    client "openai/gpt-4o"
    prompt #"
        {{_.role("system")}}
        You're a knowledgeable assistant who can summarize a relationship between two topics to a very short snippet given the field of study, and other related concepts as context.
    
        {{_.role("user")}}
        Write a summarized snippet for the relationship between "{{ edge_peek.node_1 }}" and "{{ edge_peek.node_2 }}" making sure it's about 50 words of length.
        Context: "{{ edge_peek.node_1 }}" and "{{edge_peek.node_2}}" are parts of the field of "{{ edge_peek.field }}".
    
        Also it has a the following relationships (arrow means it is related):
        {{ edge_peek.node_1_path | join(" -> ") }}
        {{ edge_peek.node_2_path | join(" -> ") }}
    
        {{ ctx.output_format }}
    "#
}

test test_node_peek {
  functions [NodePeek]
  args {
    node_peek {
        field "History"
        topic "March On Rome"
        path [
            "Causes of WWII",
            "Rise of Fascism",
            "March On Rome",
        ]
    }
  }
}

test test_edge_peek {
  functions [EdgePeek]
  args {
    edge_peek {
        field "History"
        node_1 "Territorial Losses"
        node_2 "Rhineland Demilitarization"
        node_1_path [
            "Causes of WWII",
            "Treaty of Versailles",
            "Territorial Losses"    
        ]
        node_2_path [
            "Causes of WWII",
            "Failure of Appeasement",
            "Rhineland Demilitarization"
        ]
    }
  }
}