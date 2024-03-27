using lt_api.DTOs;
using lt_api.Services.Contracts;
using Newtonsoft.Json;
using System.Text.Json;

namespace lt_api.Services
{
    public class WebSearchService : IWebSearch
    {
        private readonly ILogger<WebSearchService> logger;
        private string? apiKey;
        private string? webSearchUrl;

        public WebSearchService(IConfiguration configuration, ILogger<WebSearchService> logger)
        {
            this.logger = logger;

            apiKey = configuration["BRAVE_SEARCH:API_KEY"];
            webSearchUrl = configuration["BRAVE_SEARCH:WEB_SEARCH_URL"];
        }

        public async Task<List<WebSearchResultDTO>> Search(string query)
        {
            List<WebSearchResultDTO> results = new List<WebSearchResultDTO>();
            using (HttpClient client = new HttpClient())
            {
                string url = $"{webSearchUrl}?q={query}&safesearch=strict&count=5&search_lang=en&country=us&spellcheck=1";

                // Set any required headers or authentication for the request
                client.DefaultRequestHeaders.Add("X-Subscription-Token", apiKey);
                

                HttpResponseMessage response = await client.GetAsync(url);

                if (response.IsSuccessStatusCode)
                {
                    string responseContent = await response.Content.ReadAsStringAsync();
                    
                    dynamic? parsed = JsonConvert.DeserializeObject(responseContent);
                    var webResults = parsed?.web?.results;
                    
                    foreach (var result in webResults!)
                    {
                        results.Add(new WebSearchResultDTO($"{result.title}", $"{result.url}"));
                    }
                }
                else
                {
                    logger.LogError("Request failed with status code: {0}", response.StatusCode);
                }
            }

            return results;
        }
    }
}
