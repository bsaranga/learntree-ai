using System.Text.Json.Serialization;

namespace learntree_ai_server.Models.RequestModels
{
    public class GPTRequestModel
    {
        [JsonPropertyName("model")]
        public string? Model { get; set; }
        
        [JsonPropertyName("messages")]
        public List<GPTMessage>? Messages { get; set; }
        
        [JsonPropertyName("temperature")]
        public double Temperature { get; set; }
    }

    public class GPTMessage 
    {
        [JsonPropertyName("role")]
        public string? Role { get; set; }

        [JsonPropertyName("content")]
        public string? Content { get; set; }
    }
}