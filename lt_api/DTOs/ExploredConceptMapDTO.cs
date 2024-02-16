namespace lt_api.DTOs
{
    public class ExploredConceptMapDTO
    {
        public Guid ConceptMapId { get; set; }
        public string Topic { get; set; }
        public string Field { get; set; }
        public DateTime? LastExploredOn { get; set; }
        public DateTime CreatedOn { get; set; }

        public ExploredConceptMapDTO(Guid conceptMapId, string topic, string field, DateTime? lastExploredOn, DateTime createdOn)
        {
            ConceptMapId = conceptMapId;
            Topic = topic;
            Field = field;
            LastExploredOn = lastExploredOn;
            CreatedOn = createdOn;
        }
    }
}
