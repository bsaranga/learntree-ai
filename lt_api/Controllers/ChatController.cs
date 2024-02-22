using lt_api.DbAbstractions.Repositories;
using lt_api.DTOs;
using lt_api.Utilities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly ILogger<ChatController> logger;
        private readonly AuthorizationUtils authorizationUtils;
        private readonly ChatRepository chatRepository;

        public ChatController(ILogger<ChatController> logger, AuthorizationUtils authorizationUtils, ChatRepository chatRepository)
        {
            this.logger = logger;
            this.authorizationUtils = authorizationUtils;
            this.chatRepository = chatRepository;
        }

        [HttpPost]
        public async Task<IActionResult> AddChatEntry([FromBody] ChatEntryDTO chatEntryDTO)
        {
            try
            {
                var chatEntryGuid = await chatRepository.AddChatEntry(chatEntryDTO);
                return Ok(chatEntryGuid.ToString());
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetChatHistoriesForUser()
        {
            try
            {
                return Ok(await chatRepository.GetChatHistoryForUser(authorizationUtils.GetUserId()));
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpDelete]
        public async Task<IActionResult> RemoveChatEntry([FromBody] ChatEntryDeleteDTO chatEntryDeleteDTO)
        {
            try
            {
                return Ok(await chatRepository.RemoveChatEntry(chatEntryDeleteDTO));
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpDelete("clear")]
        public async Task<IActionResult> ClearAllChatEntries()
        {
            try
            {
                return Ok(await chatRepository.ClearAllChatEntries());
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }
    }
}
