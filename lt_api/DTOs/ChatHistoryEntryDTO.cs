namespace lt_api.DTOs
{
    public class ChatHistoryEntryDTO
    {
        public bool IsSystemMessage { get; }
        public string? Description { get; }
        public List<ConceptMapDTO>? ConceptMaps { get; }

        public ChatHistoryEntryDTO(bool isSysMessage, string? desc, List<ConceptMapDTO>? conceptMaps)
        {
            IsSystemMessage = isSysMessage;
            Description = desc;
            ConceptMaps = conceptMaps;
        }
    }
}
