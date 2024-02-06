using lt_api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace lt_api.DbAbstractions.Repositories
{
    public class ChatRepository
    {
        private readonly ApplicationDbContext _context;

        public ChatRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task AddChatEntry(ChatEntryDTO chatEntryDTO)
        {
            var chatEntry = chatEntryDTO.ToChatEntryDBModel();

            _context.ChatEntries.Add(chatEntry);
            await _context.SaveChangesAsync();
        }

        public async Task<List<ChatHistoryEntryDTO>> GetChatHistoryForUser(string userId)
        {
            var chatEntries = await _context.ChatEntries.Where(c => c.UserId == userId).OrderBy(c => c.EntryDateTimeStamp).ToListAsync();
            return chatEntries.Select(c => new ChatHistoryEntryDTO(c.IsSystemMessage, c.Description, c.ConceptMaps?.ToConceptMapDTOList())).ToList();
        }
    }
}
