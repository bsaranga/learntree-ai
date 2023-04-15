using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Services.QueryService;
using Microsoft.AspNetCore.SignalR;

namespace learntree_ai_server.Hubs
{
    public class QueryHub : Hub
    {
        private readonly QueryService queryService;

        public QueryHub(QueryService queryService)
        {
            this.queryService = queryService;
        }

        public async Task TypedInvoke(ChatRequestModel model) {
            await Clients.All.SendAsync("captureWS", model);
        }

        public async Task TestInvoke(string username) {
            await Clients.All.SendAsync("captureWS", $"Invoked by {username}");
        }

        public async Task GetRelatedTopics(ChatRequestModel chatModel) {
            
            await queryService.GetRelatedTopics(chatModel.ConnectionId, chatModel.Concepts, chatModel.Domain, null);
        }

        public async Task ExplainLikeImFive(ChatRequestModel chatModel) {

            await queryService.ExplainLikeImFive(chatModel.ConnectionId, chatModel.Concepts, chatModel.Domain);
        }

        public async Task StandardExplanation(ChatRequestModel chatModel) {
            
            await queryService.StandardExplanation(chatModel.ConnectionId, chatModel.Concepts, chatModel.Domain, chatModel.IncludeEquations);
        }
    }
}