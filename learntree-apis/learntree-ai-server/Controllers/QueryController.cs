using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Models.ResponseModels.GPT;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace learntree_ai_server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QueryController : ControllerBase
    {
        private HttpClient httpClient;
        private readonly IConfiguration configuration;
        private readonly ILogger<QueryController> logger;
        
        // GPT Info
        private readonly string? Uri;
        private readonly string? Model;
        private readonly string? ApiKey;
        private readonly string? OrganizationId;

        public QueryController(ILogger<QueryController> logger, IConfiguration configuration)
        {
            this.logger = logger;
            this.configuration = configuration;

            OrganizationId = configuration["OrganizationId"];
            Model = configuration["Model"];
            Uri = configuration["GptCompletionUri"];
            ApiKey = configuration["APIKey"];

            httpClient = new HttpClient();
            httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {ApiKey}");
            httpClient.DefaultRequestHeaders.Add("OpenAI-Organization", OrganizationId);
        }

        [HttpGet("test")]
        public IActionResult TestEndPoint() {
            return Ok(new {
                Result = "Works"
            });
        }

        [HttpPost("chat")]
        public IActionResult Chat([FromBody] ChatRequestModel chatRequestModel) {
            return Ok(chatRequestModel);
        }

        [HttpGet("test-gpt")]
        [Produces(typeof(ChatCompletion))]
        public async Task<IActionResult> TestGPT() {

            string result;
            var body = new {
                model = Model,
                messages = new List<dynamic> {
                    new {
                        role = "user",
                        content = "Hello ChatGPT"
                    }
                },
                temperature = 0.7
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri) {
                Content = httpContent
            };

            using (var response = await httpClient.SendAsync(httpRequest)) 
            {
                result = await response.Content.ReadAsStringAsync();
            }

            return Ok(JsonConvert.DeserializeObject<ChatCompletion>(result));
        }
    }
}