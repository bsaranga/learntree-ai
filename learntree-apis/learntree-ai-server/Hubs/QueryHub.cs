using System.Text;
using learntree_ai_server.Services.QueryService;
using Microsoft.AspNetCore.SignalR;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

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
            
            var stream = await queryService.GetRelatedTopics(topics, domain, null);
            var buffer = new byte[4096];
            string? readBuffer = "";

            while (true)
            {
                var readCount = await stream.ReadAsync(buffer, 0, buffer.Length);
                if (readCount > 0)
                {
                    var data = Encoding.UTF8.GetString(buffer, 0, readCount);
                    foreach (var item in data.Split('\n').Where(d => !string.IsNullOrEmpty(d)))
                    {
                        var jsonChunk = $"{item?.Substring(6)}";
                        if (jsonChunk != "[DONE]") {
                            var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk)!;
                            var objay = (JObject) deserialized?.choices[0].delta!;
                            if (objay.Count > 0) {
                                var readChunk = objay["content"]?.ToString();
                                if (readChunk != ",") {
                                    readBuffer += readChunk;
                                } else {
                                    Console.WriteLine(readBuffer.Trim());
                                    await Clients.Client(connectionId).SendAsync("captureWS", readBuffer.Trim());
                                    readBuffer = "";
                                }
                            }
                        }
                    }
                } else break;
            }

            await stream.DisposeAsync();
        }
    }
}