using lt_api.DbAbstractions.Models;

namespace lt_api.DTOs
{
    public class ConceptMapDTO
    {
        public string Topic { get; set; }
        public string Field { get; set; }
        public ConceptMapDTO(string Topic, string Field)
        {
            this.Topic = Topic;
            this.Field = Field;
        }
    }

    public static class ConceptMapRequestExtensions
    {
        public static ConceptMap ToConceptMapDBModel(this ConceptMapDTO conceptMapRequest, string UserId)
        {
            return new ConceptMap
            {
                Id = Guid.NewGuid(),
                UserId = UserId,
                Topic = conceptMapRequest.Topic,
                Field = conceptMapRequest.Field,
            };
        }
    }
}
