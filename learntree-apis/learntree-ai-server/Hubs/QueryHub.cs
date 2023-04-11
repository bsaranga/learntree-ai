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

        public async Task TestInvoke(string username) {
            await Clients.All.SendAsync("captureWS", $"Invoked by {username}");
        }

        public async Task GetRelatedTopics(string connectionId, List<string> topics, string domain) {
            
            await queryService.GetRelatedTopics(connectionId, topics, domain, null);
        }
    }
}