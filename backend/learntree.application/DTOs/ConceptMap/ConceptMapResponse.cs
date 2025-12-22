using System.Text.Json.Serialization;

namespace learntree.application.DTOs.ConceptMap;

public record ConceptMapResponse
{
    public required string Id { get; init; }
    public required string Name { get; init; }

    [JsonPropertyName("user_prompt")]
    public required string UserPrompt { get; init; }

    [JsonPropertyName("field_tags")]
    public required List<string> FieldTags { get; init; }

    public required DateTime CreatedAt { get; init; }
    public required DateTime UpdatedAt { get; init; }
}
