using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace sample_client.Controllers
{
    [ApiController]
    [Route("[controller]/id")]
    [Authorize]
    public class IdentityController : ControllerBase
    {
        private readonly ILogger<IdentityController> _logger;

        public IdentityController(ILogger<IdentityController> logger)
        {
            _logger = logger;
        }

        [HttpGet(Name = "GetStatus")]
        public IActionResult Get()
        {
            _logger.LogInformation("Logging claims");
            return new JsonResult(from c in User.Claims select new { c.Type, c.Value });
        }
    }
}