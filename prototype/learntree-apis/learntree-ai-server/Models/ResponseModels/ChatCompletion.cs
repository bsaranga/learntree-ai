using Newtonsoft.Json;

namespace learntree_ai_server.Models.ResponseModels.GPT
{

    public class ChatCompletion
    {
        [JsonProperty("id")]
        public string? Id { get; set; }

        [JsonProperty("object")]
        public string? Object { get; set; }

        [JsonProperty("created")]
        public long Created { get; set; }

        [JsonProperty("model")]
        public string? Model { get; set; }

        [JsonProperty("usage")]
        public Usage? Usage { get; set; }

        [JsonProperty("choices")]
        public List<Choice>? Choices { get; set; }
    }

    public class Usage
    {
        [JsonProperty("prompt_tokens")]
        public int PromptTokens { get; set; }

        [JsonProperty("completion_tokens")]
        public int CompletionTokens { get; set; }

        [JsonProperty("total_tokens")]
        public int TotalTokens { get; set; }
    }

    public class Choice
    {
        [JsonProperty("message")]
        public Message? Message { get; set; }

        [JsonProperty("finish_reason")]
        public string? FinishReason { get; set; }

        [JsonProperty("index")]
        public int Index { get; set; }
    }

    public class Message
    {
        [JsonProperty("role")]
        public string? Role { get; set; }

        [JsonProperty("content")]
        public string? Content { get; set; }
    }

}