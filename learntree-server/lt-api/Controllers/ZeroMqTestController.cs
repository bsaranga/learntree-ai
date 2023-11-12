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
            var subscriber = zeroMqSocketService.GetSubscriberSocket(">tcp://localhost:5555");
            subscriber.Subscribe("");

            while (true)
            {
                _logger.LogDebug("...");

                var response = subscriber.ReceiveFrameString();
                if (response == "<end>")
                    break;
                else _logger.LogInformation(response);
            }
            return Ok("Executed streaming response...");
        }
    }
}
