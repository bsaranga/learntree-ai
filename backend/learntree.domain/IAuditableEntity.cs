namespace learntree.domain;

/// <summary>
/// Interface for entities that track creation and modification timestamps.
/// Implementing entities will have CreatedAt and UpdatedAt automatically populated by ApplicationDbContext.
/// </summary>
public interface IAuditableEntity
{
    DateTime CreatedAt { get; set; }
    DateTime UpdatedAt { get; set; }
}
