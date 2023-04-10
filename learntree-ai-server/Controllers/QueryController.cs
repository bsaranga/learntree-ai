using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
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
            return Ok("Works");
        }
    }
}