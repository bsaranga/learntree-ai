function GenerateSearchQueries(prompt: string, n_query: int) -> string[] {
    client "openai/gpt-4o"
    
    prompt #"
    {{_.role("system")}}
    You're a web search assistant. Your task is to generate a list of search queries based on the user's prompt.
    You can use the following search operators:
        - `site:` to limit the search to a specific website.
        - `intitle:` to find pages with specific words in the title.
        - `inbody:` to find pages with specific words in the body.
        - `AND`, `OR`, `NOT` to combine or exclude keywords.

    {{_.role("user")}}
    User Prompt: ```{{prompt}}```

    Instructions:
        1. Generate only {{n_query}} search queries.
        2. Use several broad terms paired with specific terms using the inbody: operator
            - Example: Climate Change inbody:global warming, Physics inbody:kinetic energy, etc
    
    {{ ctx.output_format }}
  "#
}

test search_query_gen {
    functions [GenerateSearchQueries]
    args {
        prompt "Sri Lankan airlines annual report 2024"
        n_query 3
    }
}