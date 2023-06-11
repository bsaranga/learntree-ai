using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Models.ResponseModels.GPT;
using learntree_ai_server.Services.QueryService;
using Microsoft.AspNetCore.Mvc;
using NRedisStack.Search;

namespace learntree_ai_server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QueryController : ControllerBase
    {
        private readonly QueryService queryService;
        private readonly ILogger<QueryController> logger;

        public QueryController(ILogger<QueryController> logger, QueryService queryService)
        {
            this.logger = logger;
            this.queryService = queryService;
        }

        [HttpGet("test")]
        public IActionResult TestEndPoint() {
            return Ok(new {
                Result = "Works"
            });
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] GPTRequestModel query) {
            try
            {
                return Ok(await queryService.Chat(query));
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Chat method failure");
                return BadRequest();
            }
        }

        [HttpGet("definitions")]
        public IActionResult GetShortDefinitions([FromQuery] string query, [FromHeader(Name = "ConnectionId")] string connectionId)
        {
            try
            {
                var chatResponse = queryService.For(connectionId).GetDefinitions(connectionId, query, CancellationToken.None);
                return Ok("Requested");
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Chat method failure");
                return BadRequest();
            }
        }

        [HttpGet("test-gpt")]
        [Produces(typeof(ChatCompletion))]
        public async Task<IActionResult> TestGPT() {
            return Ok(await queryService.TestGPT());
        }

        [HttpGet("classifier")]
        public async Task<IActionResult> Classify([FromQuery] string query)
        {
            try
            {
                var classification = (await queryService.Classifier(query))?.Choices?.FirstOrDefault()?.Message?.Content;
                var splitClassifications = classification?.Split(',').Select(c => c.ToLower().Trim().Replace(".", string.Empty));
                return Ok(splitClassifications);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Classify method failure");
                return BadRequest();
            }
        }

        [HttpGet("pos")]
        public async Task<IActionResult> GetPartsOfSpeech([FromQuery] string text)
        {
            try
            {
                var partsOfSpeech = (await queryService.GetPartsOfSpeech(text))?.Choices?.FirstOrDefault()?.Message?.Content;
                var preFilter = partsOfSpeech?.Replace(" ", string.Empty).Replace('\n', ',');
                var splitPOS = preFilter?.Split(',').Select(c => c.ToLower().Trim().Replace(".", string.Empty));
                return Ok(splitPOS);
            }
            catch (Exception ex)
            {

                logger.LogError(ex, "POS method failure");
                return BadRequest();
            }
        }
    }
}