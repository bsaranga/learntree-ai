using lt_api.DbAbstractions.Models;

namespace lt_api.DTOs
{
    public class ChatEntryDTO
    {
        public string UserId { get; set; }
        public DateTime EntryDateTimeStamp { get; set; }
        public bool IsSystemMessage { get; set; }
        public string? Description { get; set; }
        public List<ConceptMap>? ConceptMaps { get; set; }

        public ChatEntryDTO(string UserId, DateTime EntryDateTimeStamp, bool IsSystemMessage, string? Description, List<ConceptMap> ConceptMaps)
        {
            this.UserId = UserId;
            this.EntryDateTimeStamp = EntryDateTimeStamp;
            this.IsSystemMessage = IsSystemMessage;
            this.Description = Description;
            this.ConceptMaps = ConceptMaps;
        }
    }

    public class ConceptMap
    {
        public string Topic { get; set; }
        public string Field { get; set; }
        public ConceptMap(string Topic, string Field)
        {
            this.Topic = Topic;
            this.Field = Field;
        }
    }

    public static class ChatEntryRequestExtensions
    {
        public static ChatEntry ToChatEntryDBModel(this ChatEntryDTO chatEntryRequest)
        {
            return new ChatEntry
            {
                Id = Guid.NewGuid(),
                UserId = chatEntryRequest.UserId,
                EntryDateTimeStamp = chatEntryRequest.EntryDateTimeStamp,
                IsSystemMessage = chatEntryRequest.IsSystemMessage,
                Description = chatEntryRequest.Description,
                ConceptMaps = chatEntryRequest.ConceptMaps?.ToConceptMapString()
            };
        }

        public static string ToConceptMapString(this List<ConceptMap> conceptMaps)
        {
            return string.Join(", ", conceptMaps.Select(c => $"{c.Topic}:{c.Field}"));
        }

        public static List<ConceptMap>? ToConceptMapList(this string conceptMaps)
        {
            var commaSeparatedValues = conceptMaps.Split(", ");
            if (commaSeparatedValues.Length > 1 && commaSeparatedValues[0] != "")
                return commaSeparatedValues.Select(c => new ConceptMap(c.Split(":")[0], c.Split(":")[1])).ToList();
            else return null;
        }

        public static ChatHistoryEntryDTO ToChatHistoryEntry(this ChatEntryDTO chatEntryDTO)
        {
            return new ChatHistoryEntryDTO(chatEntryDTO.IsSystemMessage, chatEntryDTO.Description, chatEntryDTO.ConceptMaps);
        }
    }
}
