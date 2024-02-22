using lt_api.DbAbstractions.Models;
using lt_api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace lt_api.DbAbstractions.Repositories
{
    public class ChatRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly ConceptMapRepository conceptMapRepository;

        public ChatRepository(ApplicationDbContext context, ConceptMapRepository conceptMapRepository)
        {
            _context = context;
            this.conceptMapRepository = conceptMapRepository;
        }

        public async Task<Guid> AddChatEntry(ChatEntryDTO chatEntryDTO)
        {
            string? conceptMapGuids = null;
            // save the concept maps first and then pass the list of ids here
            if (chatEntryDTO.ConceptMaps != null && chatEntryDTO.ConceptMaps.Count > 0)
                conceptMapGuids = string.Join(";", conceptMapRepository.AddConceptMaps(chatEntryDTO.ConceptMaps));

            var chatEntry = chatEntryDTO.ToChatEntryDBModel(conceptMapGuids);

            _context.ChatEntries.Add(chatEntry);
            await _context.SaveChangesAsync();

            return chatEntry.Id;
        }

        public async Task<List<ChatHistoryEntryDTO>> GetChatHistoryForUser(string userId)
        {
            // chat entries have pointers to concept maps in the conceptmaps column which is nullable
            List<ChatHistoryEntryDTO> result = new ();
            var chatEntriesByUser = await _context.ChatEntries.Where(ce => ce.UserId == userId).OrderBy(ce => ce.CreatedOn).ToListAsync();

            foreach (var chatEntry in chatEntriesByUser)
            {
                if (chatEntry.ConceptMaps != null)
                {
                    var conceptMapGuids = chatEntry.ConceptMaps.Split(";").Select(guid => Guid.Parse(guid));
                    var conceptMaps = await _context.ConceptMaps.Where(cm => conceptMapGuids.Contains(cm.Id)).Select(cm => new ConceptMapDTO(cm.Id.ToString(), cm.Topic, cm.Field, cm.Explored)).ToListAsync();
                    result.Add(new ChatHistoryEntryDTO(chatEntry.Id, chatEntry.RelatedUserChatEntryId, chatEntry.IsSystemMessage, chatEntry.Description, conceptMaps));
                }
                else
                {
                    result.Add(new ChatHistoryEntryDTO(chatEntry.Id, chatEntry.RelatedUserChatEntryId, chatEntry.IsSystemMessage, chatEntry.Description, null));
                }
            }

            return result;
        }

        public async Task<bool> RemoveChatEntry(ChatEntryDeleteDTO chatEntryDeleteDTO)
        {
            var chatEntriesToBeRemoved = await _context.ChatEntries.Where(c => c.Id == chatEntryDeleteDTO.UserMessageGuid || c.Id == chatEntryDeleteDTO.SystemMessageGuid).ToListAsync();
            _context.ChatEntries.RemoveRange(chatEntriesToBeRemoved);
            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<bool> ClearAllChatEntries()
        {
            _context.ChatEntries.RemoveRange(_context.ChatEntries);
            return await _context.SaveChangesAsync() > 0;
        }
    }
}
