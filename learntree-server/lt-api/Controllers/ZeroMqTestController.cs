using Microsoft.AspNetCore.Mvc;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ZeroMqTestController : ControllerBase
    {
        private readonly ILogger<ZeroMqTestController> _logger;

        public ZeroMqTestController(ILogger<ZeroMqTestController> logger)
        {
            this._logger = logger;
        }
        
        [HttpGet]
        public IActionResult GetResponse()
        {
            _logger.LogInformation("Received request...");
            return Ok("hello world...");
        }
    }
}
