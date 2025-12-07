namespace learntree.domain;

/// <summary>
/// Metadata for a concept map, stored as JSON in the database.
/// </summary>
public class ConceptMapMetadata
{
    /// <summary>
    /// Domain tags categorizing the concept map (at least 1 required).
    /// </summary>
    public required List<string> Domains { get; set; }

    /// <summary>
    /// Auto-generated description of the concept map.
    /// </summary>
    public required string Description { get; set; }

    /// <summary>
    /// Size metrics for the concept map.
    /// </summary>
    public required ConceptMapSize Size { get; set; }
}

/// <summary>
/// Size metrics for a concept map.
/// </summary>
public class ConceptMapSize
{
    /// <summary>
    /// Number of nodes in the concept map.
    /// </summary>
    public int NodeCount { get; set; }

    /// <summary>
    /// Number of edges in the concept map.
    /// </summary>
    public int EdgeCount { get; set; }
}
