using learntree_ai_server.Models.RequestModels;
using Microsoft.AspNetCore.Mvc;

namespace learntree_ai_server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QueryController : ControllerBase
    {
        private readonly ILogger<QueryController> logger;

        public QueryController(ILogger<QueryController> logger)
        {
            this.logger = logger;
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
    }
}