using lt_api.DbAbstractions.Repositories;
using lt_api.Models.Request;
using Microsoft.AspNetCore.Mvc;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChatController : ControllerBase
    {
        private readonly ILogger<ChatController> logger;
        private readonly ChatRepository chatRepository;

        public ChatController(ILogger<ChatController> logger, ChatRepository chatRepository)
        {
            this.logger = logger;
            this.chatRepository = chatRepository;
        }

        [HttpPost]
        public async Task<IActionResult> AddChatEntry([FromBody] ChatEntryRequest chatEntryRequest)
        {
            try
            {
                await chatRepository.AddChatEntry(chatEntryRequest);
                return Created();
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }
    }
}
