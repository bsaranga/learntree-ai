namespace lt_api.DbAbstractions.Models
{
    public class GraphData : BaseModel
    {
        public int Id { get; set; }
        public DateTime Timestamp { get; set; }
        public string? GraphJson { get; set; }
        public Guid FkConceptMapId { get; set; }

        /// <summary>
        /// Concept map entry associated with this graph datum
        /// </summary>
        public ConceptMap ConceptMap { get; set; } = null!;
    }
}
