namespace lt_api.DTOs
{
    public class ChatHistoryEntryDTO
    {
        public bool IsSystemMessage { get; }
        public string? Description { get; }
        public List<ConceptMap>? ConceptMaps { get; }

        public ChatHistoryEntryDTO(bool isSysMessage, string? desc, List<ConceptMap>? conceptMaps)
        {
            IsSystemMessage = isSysMessage;
            Description = desc;
            ConceptMaps = conceptMaps;
        }
    }
}
