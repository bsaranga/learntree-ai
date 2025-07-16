// Learn more about clients at https://docs.boundaryml.com/docs/snippets/clients/overview
client<llm> Gemma3ViaOllama {
  provider "openai-generic"
  options {
    base_url "http://localhost:11434/v1"
    model gemma3
  }
}

client<llm> CustomGPT4o {
  provider openai
  options {
    model "gpt-4o"
    api_key env.OPENAI_API_KEY
  }
}

client<llm> CustomGPT4oMini {
  provider openai
  retry_policy Exponential
  options {
    model "gpt-4o-mini"
    api_key env.OPENAI_API_KEY
  }
}

client<llm> CustomGPT4_1 {
  provider openai
  retry_policy Exponential
  options {
    model "gpt-4.1-2025-04-14"
    api_key env.OPENAI_API_KEY
  }
}

client<llm> CustomGPT4_1_Mini {
  provider openai
  retry_policy Exponential
  options {
    model "gpt-4.1-mini-2025-04-14"
    api_key env.OPENAI_API_KEY
  }
}

client<llm> CustomGPT4_1_Nano {
  provider openai
  retry_policy Exponential
  options {
    model "gpt-4.1-nano-2025-04-14"
    api_key env.OPENAI_API_KEY
  }
}

client<llm> DeepSeekV3 {
  provider openai-generic
  options {
    base_url https://api.fireworks.ai/inference/v1/chat/completions
    model "accounts/fireworks/models/deepseek-v3"
    api_key env.FIREWORKS_API_KEY
  }
}

// https://docs.boundaryml.com/docs/snippets/clients/round-robin


// https://docs.boundaryml.com/docs/snippets/clients/fallback
client<llm> OpenaiFallback {
  provider fallback
  options {
    // This will try the clients in order until one succeeds
    strategy [CustomGPT4oMini, CustomGPT4oMini]
  }
}

// https://docs.boundaryml.com/docs/snippets/clients/retry
retry_policy Constant {
  max_retries 3
  // Strategy is optional
  strategy {
    type constant_delay
    delay_ms 200
  }
}

retry_policy Exponential {
  max_retries 2
  // Strategy is optional
  strategy {
    type exponential_backoff
    delay_ms 300
    multiplier 1.5
    max_delay_ms 10000
  }
}