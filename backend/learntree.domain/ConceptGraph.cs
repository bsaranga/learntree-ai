using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a concept graph created by a user.
/// </summary>
public class ConceptGraph : IAuditableEntity
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the concept graph.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Name of the concept graph.
    /// </summary>
    [Required]
    [MaxLength(256)]
    public string Name { get; set; } = null!;

    /// <summary>
    /// Metadata containing domain tags, description, and size information.
    /// Stored as JSON in PostgreSQL.
    /// </summary>
    [Required]
    [Column(TypeName = "jsonb")]
    public ConceptGraphMetadata Metadata { get; set; } = null!;

    /// <summary>
    /// Foreign key to the user who created this concept graph.
    /// </summary>
    [Required]
    public string UserId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the user who created this concept graph.
    /// </summary>
    [ForeignKey(nameof(UserId))]
    public ApplicationUser User { get; set; } = null!;

    /// <summary>
    /// Timestamp when the concept graph was created (auto-populated).
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Timestamp when the concept graph was last updated (auto-populated).
    /// </summary>
    public DateTime UpdatedAt { get; set; }
}
