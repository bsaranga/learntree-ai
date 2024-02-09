namespace lt_api.DbAbstractions.Models
{
    public class ConceptMap : BaseModel
    {
        public Guid Id { get; set; }
        public string UserId { get; set; } = null!;
        public string Topic { get; set; } = null!;
        public string Field { get; set; } = null!;
        public bool Explored { get; set; }

        /// <summary>
        /// Contains the graph data associated with this concept map.
        /// </summary>
        public ICollection<GraphData> GraphData { get; } = new List<GraphData>();
    }
}
