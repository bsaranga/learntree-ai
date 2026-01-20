namespace learntree.application.DTOs.KnowledgeGraph;

public record UpdateKnowledgeGraphRequest
{
    /// <summary>
    /// Updated name of the knowledge graph.
    /// </summary>
    public string? Name { get; init; }

    /// <summary>
    /// Updated user prompt.
    /// </summary>
    public string? UserPrompt { get; init; }

    /// <summary>
    /// Updated field tags.
    /// </summary>
    public List<string>? FieldTags { get; init; }
}
