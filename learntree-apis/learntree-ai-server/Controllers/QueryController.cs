using System.Text;
using learntree_ai_server.Hubs;
using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Services.QueryService;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace learntree_ai_server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QueryController : ControllerBase
    {
        private readonly ILogger<QueryController> logger;
        private IHubContext<QueryHub> HubContext;
        private readonly QueryService queryService;

        public QueryController(ILogger<QueryController> logger, IHubContext<QueryHub> hubContext, QueryService queryService)
        {
            this.queryService = queryService;
            this.HubContext = hubContext;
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