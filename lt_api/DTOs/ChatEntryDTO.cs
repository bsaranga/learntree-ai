using lt_api.DbAbstractions.Models;

namespace lt_api.DTOs
{
    public class ChatEntryDTO
    {
        public string UserId { get; set; }
        public DateTime EntryDateTimeStamp { get; set; }
        public bool IsSystemMessage { get; set; }
        public string? Description { get; set; }
        public List<ConceptMapDTO>? ConceptMaps { get; set; }

        public ChatEntryDTO(string UserId, DateTime EntryDateTimeStamp, bool IsSystemMessage, string? Description, List<ConceptMapDTO> ConceptMaps)
        {
            this.UserId = UserId;
            this.EntryDateTimeStamp = EntryDateTimeStamp;
            this.IsSystemMessage = IsSystemMessage;
            this.Description = Description;
            this.ConceptMaps = ConceptMaps;
        }
    }

    public static class ChatEntryRequestExtensions
    {
        public static ChatEntry ToChatEntryDBModel(this ChatEntryDTO chatEntryRequest, string? conceptMapList)
        {
            return new ChatEntry
            {
                Id = Guid.NewGuid(),
                UserId = chatEntryRequest.UserId,
                EntryDateTimeStamp = chatEntryRequest.EntryDateTimeStamp,
                IsSystemMessage = chatEntryRequest.IsSystemMessage,
                Description = chatEntryRequest.Description,
                ConceptMaps = conceptMapList
            };
        }

        public static ChatHistoryEntryDTO ToChatHistoryEntry(this ChatEntryDTO chatEntryDTO)
        {
            return new ChatHistoryEntryDTO(chatEntryDTO.IsSystemMessage, chatEntryDTO.Description, chatEntryDTO.ConceptMaps);
        }
    }
}
