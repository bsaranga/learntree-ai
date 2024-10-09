using lt_api.DTOs;

namespace lt_api.DbAbstractions.Models
{
    public class ConceptMap : BaseModel
    {
        public Guid Id { get; set; }
        public string UserId { get; set; } = null!;
        public string Topic { get; set; } = null!;
        public string Field { get; set; } = null!;
        public bool Explored { get; set; }
        public DateTime? LastExplored { get; set; }

        /// <summary>
        /// Contains the graph data associated with this concept map.
        /// </summary>
        public ICollection<GraphData> GraphData { get; } = new List<GraphData>();
    }

    public static class ConceptMapExtensions
    {
        public static ConceptMapDTO ToDTO(this ConceptMap conceptMap)
        {
            return new ConceptMapDTO(conceptMap.Id.ToString(), conceptMap.Topic, conceptMap.Field, conceptMap.Explored);
        }
    }
}
