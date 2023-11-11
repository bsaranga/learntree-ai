using learntree_ai_server.Cache;
using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Services.CorrelationService;
using learntree_ai_server.Services.QueryService;
using Microsoft.AspNetCore.SignalR;

namespace learntree_ai_server.Hubs
{
    public class QueryHub : Hub
    {
        public HubCorrelation correlator;
        private readonly RedisProvider redisProvider;
        private readonly QueryService queryService;

        public QueryHub(QueryService queryService, HubCorrelation correlator, RedisProvider redisProvider)
        {
            this.correlator = correlator;
            this.redisProvider = redisProvider;
            this.queryService = queryService;
        }

        public void StopCorrelatedProcess(string correlationId) {
            correlator.CancelCorrelatedProcess(Guid.Parse(correlationId));
            Console.WriteLine("Stopped Correlated Process");
        }

        public async Task GetRelatedTopics(ChatRequestModel chatModel) {
            
            await queryService.For(chatModel.ConnectionId).GetRelatedTopics(chatModel.ConnectionId, chatModel.Concept, chatModel.Domain, null);
        }

        public async Task ExplainLikeImFive(ChatRequestModel chatModel) {

            await queryService.For(chatModel.ConnectionId).ExplainLikeImFive(chatModel.ConnectionId, chatModel.Concept, chatModel.Domain);
        }

        public async Task StandardExplanation(ChatRequestModel chatModel) {
            var cancellationToken = await correlator.CreateNewCancellationCorrelation(chatModel.ConnectionId);
            await queryService.For(chatModel.ConnectionId).StandardExplanation(chatModel.ConnectionId, chatModel.Concept, chatModel.Domain, chatModel.IncludeEquations, chatModel.IncludeCode, cancellationToken);
        }

        public override async Task OnConnectedAsync()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{Context.ConnectionId}");
            redisProvider.GetConnectionMultiplexer().GetDatabase(0).StringSet(Context.ConnectionId.ToString(), "LearnTree_HubConnection");
            await base.OnConnectedAsync();
        }

        public override Task OnDisconnectedAsync(Exception? exception)
        {
            redisProvider.GetConnectionMultiplexer().GetDatabase(0).StringGetDelete(Context.ConnectionId.ToString());
            return base.OnDisconnectedAsync(exception);
        }
    }
}