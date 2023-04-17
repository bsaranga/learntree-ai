namespace learntree_ai_server.Models.RequestModels
{
    public class GPTRequestModel
    {
        public string? model { get; set; }
        public List<GPTMessage>? messages { get; set; }
        public double temperature { get; set; }
    }

    public class GPTMessage {
        public string? role { get; set; }
        public string? content { get; set; }
    }
}