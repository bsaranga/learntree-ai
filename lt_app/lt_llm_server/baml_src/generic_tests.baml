// Defining a data model.
enum Truthiness {
    Truthy
    Falsy
    NotSure
}

function DetermineTruth(user_prompt: string) -> Truthiness {
  client "openai-generic/accounts/fireworks/models/deepseek-v3"
  prompt #"
    {{_.role("system")}}
    You are a helpful assistant that determines the truthiness of a statement.

    {{_.role("user")}}
    Given the following statement, determine if it is true or false or if you are not sure:
    {{ user_prompt }}

    {{ ctx.output_format }}
  "#
}

// Test the function with a sample resume. Open the VSCode playground to run this.
test determine_truth {
  functions [DetermineTruth]
  args {
    user_prompt #"
      The sky is orange-red.
    "#
  }
}