namespace learntree_ai_server.Models.RequestModels
{
    public class ChatRequestModel
    {
        public string ConnectionId { get; }
        public string Concept { get; }
        public string Domain { get; }
        public bool IncludeEquations { get; }
        
        public ChatRequestModel(string connectionId, string concept, string domain, bool includeEquations) 
        {
            this.ConnectionId = connectionId;
            this.Concept = concept;
            this.Domain = domain;
            this.IncludeEquations = includeEquations;
        }
    }
}