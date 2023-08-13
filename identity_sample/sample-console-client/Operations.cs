using IdentityModel.Client;
using System.Text.Json;

namespace sample_console_client
{
    public class Operations
    {
        private readonly HttpClient _httpClient;
        private DiscoveryDocumentResponse? disco;
        private string? accessToken;
        public Operations()
        {
            _httpClient = new HttpClient();
        }

        public async Task GetDiscoveryDocument()
        {
            disco = await _httpClient.GetDiscoveryDocumentAsync("https://localhost:5000");

            if (disco.IsError)
            {
                Console.WriteLine(disco.Error);
            } else
            {
                Console.WriteLine(disco.Raw);
            }
        }

        public async Task GetToken()
        {
            if (disco == null) await GetDiscoveryDocument();

            var tokenResponse = await _httpClient.RequestClientCredentialsTokenAsync(new ClientCredentialsTokenRequest
            {
                Address = disco?.TokenEndpoint,
                ClientId = "client",
                ClientSecret = "secret",
                Scope = "api1"
            });

            if (tokenResponse.IsError) {
                Console.WriteLine(tokenResponse.Error);
            } else
            {
                Console.WriteLine(tokenResponse.Raw);
                accessToken = tokenResponse.AccessToken;
            }
        }

        public async Task CallApiWithAccessToken()
        {
            if (accessToken != null)
            {
                _httpClient.SetBearerToken(accessToken);
                var response = await _httpClient.GetAsync("https://localhost:5001/identity/id");

                if (!response.IsSuccessStatusCode)
                {
                    Console.WriteLine(response.StatusCode.ToString());
                } else
                {
                    var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync()).RootElement;
                    Console.WriteLine(JsonSerializer.Serialize(doc, new JsonSerializerOptions
                    {
                        WriteIndented = true
                    }));
                }

            } else Console.WriteLine("NO ACCESS TOKEN");
        }
    }
}
