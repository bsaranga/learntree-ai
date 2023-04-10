using Microsoft.AspNetCore.SignalR;

namespace learntree_ai_server.Hubs
{
    public class QueryHub : Hub
    {
        public async Task TestInvoke(string username) {
            await Clients.All.SendAsync("captureWS", $"Invoked by {username}");
        }
    }
}