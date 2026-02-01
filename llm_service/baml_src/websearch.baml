class InitialWebSearch {
    root_concepts string[] @description("The main concepts related to the user's prompt")
    field_tags string[] @description("The relevant fields or disciplines for the search")
    user_prompt string @description("The prompt provided by the user to initiate the search")
}

function GenerateSearchQueries(input: InitialWebSearch) -> string[] {
  client "GPTOSS120b"
    prompt #"
        {{_.role("system")}}
        You are an expert at generating effective web search queries.

        The user provided the following prompt to initiate a search:
        "{{ input.user_prompt }}"

        The main concepts related to this prompt are:
        {% for concept in input.root_concepts %}
        - {{ concept }}
        {% endfor %}

        The relevant fields or disciplines for this search are:
        {{ input.field_tags | join(", ") }}

        Guidelines for generating search queries:
        - Create 3-5 concise and focused search queries
        - Each query should incorporate one or more of the main concepts
        - Use terminology relevant to the specified fields/disciplines
        - Ensure queries are likely to yield useful and relevant results

        {{ ctx.output_format }}
    "#
}

test test_generate_search_queries {
  functions [GenerateSearchQueries]
  args {
    input {
        root_concepts ["wave-particle duality", "quantum entanglement", "superposition", "uncertainty principle"]
        field_tags ["physics", "quantum mechanics", "theoretical physics", "science education"]
        user_prompt "Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle."
    }
  }
}