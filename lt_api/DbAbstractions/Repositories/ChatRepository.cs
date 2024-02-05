using lt_api.Models.Request;

namespace lt_api.DbAbstractions.Repositories
{
    public class ChatRepository
    {
        private readonly ApplicationDbContext _context;

        public ChatRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task AddChatEntry(ChatEntryRequest chatEntryRequest)
        {
            var chatEntry = chatEntryRequest.ToChatEntry();

            _context.ChatEntries.Add(chatEntry);
            await _context.SaveChangesAsync();
        }
    }
}
