using lt_application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using NetMQ;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ZeroMqTestController : ControllerBase
    {
        private readonly ILogger<ZeroMqTestController> _logger;
        private readonly IZeroMqSocketService zeroMqSocketService;

        public ZeroMqTestController(ILogger<ZeroMqTestController> logger, IZeroMqSocketService zeroMqSocketService)
        {
            this._logger = logger;
            this.zeroMqSocketService = zeroMqSocketService;
        }
        
        [HttpGet]
        public IActionResult GetStreamingResponse()
        {
            _logger.LogInformation("Sending request...");

            var requestSocket = zeroMqSocketService.GetRequestSocket(">tcp://localhost:5556");
            
            requestSocket.SendFrame("requesting stream...");

            while (true)
            {
                var response = requestSocket.ReceiveFrameString();
                _logger.LogInformation(response);

                if (!string.IsNullOrEmpty(response))
                {
                    break;
                }
            }

            return Ok("Requested...");
        }
    }
}
