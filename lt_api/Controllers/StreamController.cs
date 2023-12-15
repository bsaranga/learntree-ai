using Microsoft.AspNetCore.Mvc;
using System.Text;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StreamController : ControllerBase
    {
        private readonly ILogger<StreamController> logger;

        public StreamController(ILogger<StreamController> logger)
        {
            this.logger = logger;
        }

        [HttpGet("test")]
        public IActionResult Test()
        {
            var user = User;
            var context = HttpContext;
            var request = Request;

            return Ok(new
            {
                Message = "Works"
            });
        }

        [HttpGet("sse")]
        public async Task GetSse()
        {
            Response.Headers.Append("Content-Type", "text/event-stream");
            Response.Headers.Append("Cache-Control", "no-cache");
            Response.Headers.Append("Connection", "keep-alive");

            var cancellationToken = HttpContext.RequestAborted;

            try
            {
                for (int i = 0; i < 10; i++)
                {
                    var message = $"data: Event {i} at {DateTime.Now}\n\n";
                    var messageBytes = Encoding.UTF8.GetBytes(message);

                    await Response.Body.WriteAsync(messageBytes, 0, messageBytes.Length, cancellationToken);
                    await Response.Body.FlushAsync(cancellationToken);

                    await Task.Delay(250, cancellationToken);
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
            }
            finally
            {
                Response.Body.Close();
                await Response.CompleteAsync();
            }
        }
    }
}
