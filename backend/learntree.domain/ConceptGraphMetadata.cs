using System.Text.Json.Serialization;

namespace learntree.domain;

/// <summary>
/// Metadata for a concept graph, stored as JSON in the database.
/// </summary>
public class ConceptGraphMetadata
{
    /// <summary>
    /// The user's original prompt used to generate the concept graph.
    /// </summary>
    [JsonPropertyName("user_prompt")]
    public required string UserPrompt { get; set; }

    /// <summary>
    /// Tags categorizing the fields/domains of the concept graph.
    /// </summary>
    [JsonPropertyName("field_tags")]
    public required List<string> FieldTags { get; set; }
}
