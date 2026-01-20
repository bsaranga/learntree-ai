using System.Text.Json.Serialization;

namespace learntree.domain;

/// <summary>
/// Metadata for a knowledge graph, stored as JSON in the database.
/// </summary>
public class KnowledgeGraphMetadata
{
    /// <summary>
    /// The user's original prompt used to generate the knowledge graph.
    /// </summary>
    [JsonPropertyName("user_prompt")]
    public required string UserPrompt { get; set; }

    /// <summary>
    /// Tags categorizing the fields/domains of the knowledge graph.
    /// </summary>
    [JsonPropertyName("field_tags")]
    public required List<string> FieldTags { get; set; }
}
