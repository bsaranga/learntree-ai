namespace lt_api.DbAbstractions.Models
{
    public class ChatEntry : BaseModel
    {
        public Guid Id { get; set; }
        public string? UserId { get; set; }
        public DateTime EntryDateTimeStamp { get; set; }
        public bool IsSystemMessage { get; set; }
        public Guid? RelatedUserChatEntryId { get; set; }
        public string? Description { get; set; }
        /// <summary>
        /// JSON representation of the concept map topic/field pairs
        /// </summary>
        public string? ConceptMaps { get; set; }
    }
}
