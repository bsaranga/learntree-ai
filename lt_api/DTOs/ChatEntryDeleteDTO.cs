namespace lt_api.DTOs
{
    public class ChatEntryDeleteDTO
    {
        public Guid UserMessageGuid { get; set; }
        public Guid SystemMessageGuid { get; set; }
    }
}
