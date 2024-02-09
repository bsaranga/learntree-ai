using lt_api.DbAbstractions.Models;

namespace lt_api.DTOs
{
    public class ConceptMapDTO
    {
        public string ConceptMapId { get; set; }
        public string Topic { get; set; }
        public string Field { get; set; }
        public bool Explored { get; set; }
        public ConceptMapDTO(string ConceptMapId, string Topic, string Field, bool Explored)
        {
            this.ConceptMapId = ConceptMapId;
            this.Topic = Topic;
            this.Field = Field;
            this.Explored = Explored;
        }
    }

    public static class ConceptMapRequestExtensions
    {
        public static ConceptMap ToConceptMapDBModel(this ConceptMapDTO conceptMapRequest, string UserId)
        {
            return new ConceptMap
            {
                Id = Guid.Parse(conceptMapRequest.ConceptMapId),
                UserId = UserId,
                Topic = conceptMapRequest.Topic,
                Field = conceptMapRequest.Field,
            };
        }
    }
}
