namespace learntree_ai_server.Models.RequestModels
{
    public class ChatRequestModel
    {
        public string ConnectionId { get; }
        public List<string> Concepts { get; }
        public string Domain { get; }
        public bool IncludeEquations { get; }
        
        public ChatRequestModel(string connectionId, List<string> concepts, string domain, bool includeEquations) 
        {
            this.ConnectionId = connectionId;
            this.Concepts = concepts;
            this.Domain = domain;
            this.IncludeEquations = includeEquations;
        }
    }
}