function LatinWords() -> string[] {
  client Gemma3ViaOllama
  prompt #"
    {{_.role("system")}}
    You always respond with a list of strings.

    {{_.role("user")}}
    Print a list of random latin words.

    {{ ctx.output_format }}
  "#
}

test test_extraction_of_condensed_metadata {
  functions [LatinWords]
  args {}
}