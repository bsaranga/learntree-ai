namespace lt_api.DTOs
{
    public class ChatHistoryEntryDTO
    {
        public Guid Id { get; set; }
        public Guid? UserMessageRef { get; set; }
        public bool IsSystemMessage { get; }
        public string? Description { get; }
        public List<ConceptMapDTO>? ConceptMaps { get; }

        public ChatHistoryEntryDTO(Guid id, Guid? userMessageRef, bool isSysMessage, string? desc, List<ConceptMapDTO>? conceptMaps)
        {
            Id = id;
            UserMessageRef = userMessageRef;
            IsSystemMessage = isSysMessage;
            Description = desc;
            ConceptMaps = conceptMaps;
        }
    }
}
