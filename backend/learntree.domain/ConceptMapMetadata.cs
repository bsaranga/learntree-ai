using System.Text.Json.Serialization;

namespace learntree.domain;

/// <summary>
/// Metadata for a concept map, stored as JSON in the database.
/// </summary>
public class ConceptMapMetadata
{
    /// <summary>
    /// The user's original prompt used to generate the concept map.
    /// </summary>
    [JsonPropertyName("user_prompt")]
    public required string UserPrompt { get; set; }

    /// <summary>
    /// Tags categorizing the fields/domains of the concept map.
    /// </summary>
    [JsonPropertyName("field_tags")]
    public required List<string> FieldTags { get; set; }
}
