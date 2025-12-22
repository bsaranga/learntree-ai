namespace learntree.application.DTOs.ConceptMap;

public record UpdateConceptMapRequest
{
    /// <summary>
    /// Updated name of the concept map.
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
