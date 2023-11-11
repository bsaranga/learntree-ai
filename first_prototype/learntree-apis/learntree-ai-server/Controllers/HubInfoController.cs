using learntree_ai_server.Hubs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace learntree_ai_server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HubInfoController : ControllerBase
    {
        private readonly ILogger<HubInfoController> logger;
        private readonly IConfiguration configuration;
        private readonly IHubContext<QueryHub> hubContext;

        public HubInfoController(ILogger<HubInfoController> logger, IConfiguration configuration, IHubContext<QueryHub> hubContext)
        {
            this.logger = logger;
            this.configuration = configuration;
            this.hubContext = hubContext;
        }

        [HttpGet]
        public IActionResult GetHubInfo()
        {
            return Ok();
        }
    }
}
