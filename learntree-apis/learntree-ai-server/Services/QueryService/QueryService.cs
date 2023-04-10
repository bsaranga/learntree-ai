using Newtonsoft.Json;

namespace learntree_ai_server.Services.QueryService
{
    public class QueryService
    {
        private readonly string? OrganizationId;
        private readonly string? Model;
        private readonly string? Uri;
        private readonly string? ApiKey;
        private HttpClient httpClient;

        public QueryService(IConfiguration configuration)
        {
            OrganizationId = configuration["OrganizationId"];
            Model = configuration["Model"];
            Uri = configuration["GptCompletionUri"];
            ApiKey = configuration["APIKey"];

            httpClient = new HttpClient();
            httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {ApiKey}");
            httpClient.DefaultRequestHeaders.Add("OpenAI-Organization", OrganizationId);
        }

        public async Task<Stream> GetRelatedTopics(List<string> topics, string domain, CancellationToken? cancellationToken = null) {
            
            string[] sys_queries = new string[] {
                "When a list of words/phrases are provided, treat them as a precursor and list further sub-topics, constituent topics, key words of the definition of the given word(s)/phrase for the domain which is the last element of the list. Results should be lower case comma separated values only.",
                "When a list of words/phrases are provided, give related words/key-words or phrases, for a concept map as comma separated values for the given domain which is the last element of the list."
                };

            var body = new {
                model = Model,
                messages = new List<dynamic> {
                    new {
                        role = "system",
                        content = sys_queries[1]
                    },
                    new {
                        role = "user",
                        content = $"[{string.Join(", ", topics)} {domain}]"
                    }
                },
                temperature = 0.5,
                stream = true,
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri) {
                Content = httpContent
            };
            var httpCompletionOption = HttpCompletionOption.ResponseHeadersRead;

            using (var response = cancellationToken == null ? await httpClient.SendAsync(httpRequest, httpCompletionOption) 
                                                            : await httpClient.SendAsync(httpRequest, httpCompletionOption, (CancellationToken) cancellationToken)) 
            {
                return await response.Content.ReadAsStreamAsync();   
            }
        }
    }
}