using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Services.CorrelationService;
using learntree_ai_server.Services.QueryService;
using Microsoft.AspNetCore.SignalR;

namespace learntree_ai_server.Hubs
{
    public class QueryHub : Hub
    {
        public HubCorrelation correlator;
        private readonly QueryService queryService;

        public QueryHub(QueryService queryService, HubCorrelation correlator)
        {
            this.correlator = correlator;
            this.queryService = queryService;
        }

        public async Task TypedInvoke(ChatRequestModel model) {
            
            await Clients.All.SendAsync("captureWS", model);
        }

        public async Task TestInvoke(string username) {
            
            await Clients.All.SendAsync("captureWS", $"Invoked by {username}");
        }

        public void StopCorrelatedProcess(string correlationId) {
            correlator.CancelCorrelatedProcess(Guid.Parse(correlationId));
            Console.WriteLine("Stopped Correlated Process");
        }

        public async Task GetRelatedTopics(ChatRequestModel chatModel) {
            
            await queryService.GetRelatedTopics(chatModel.ConnectionId, chatModel.Concept, chatModel.Domain, null);
        }

        public async Task ExplainLikeImFive(ChatRequestModel chatModel) {

            await queryService.ExplainLikeImFive(chatModel.ConnectionId, chatModel.Concept, chatModel.Domain);
        }

        public async Task StandardExplanation(ChatRequestModel chatModel) {
            var cancellationToken = await correlator.CreateNewCancellationCorrelation(chatModel.ConnectionId);
            await queryService.StandardExplanation(chatModel.ConnectionId, chatModel.Concept, chatModel.Domain, chatModel.IncludeEquations, cancellationToken);
        }
    }
}