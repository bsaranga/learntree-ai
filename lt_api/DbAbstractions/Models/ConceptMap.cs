namespace lt_api.DbAbstractions.Models
{
    public class ConceptMap : BaseModel
    {
        public Guid Id { get; set; }
        public string? UserId { get; set; }
        public string? Topic { get; set; }
        public string? Field { get; set; }
    }
}
