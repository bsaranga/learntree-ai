namespace learntree.application.DTOs.ConceptGraph;

public record UpdateConceptGraphRequest
{
    /// <summary>
    /// Updated name of the concept graph.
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
