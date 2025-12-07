using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using learntree.infrastructure;

namespace learntree.domain;

/// <summary>
/// Represents a concept map created by a user.
/// </summary>
public class ConceptMap : IAuditableEntity
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the concept map.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Name of the concept map.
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
    public ConceptMapMetadata Metadata { get; set; } = null!;

    /// <summary>
    /// Foreign key to the user who created this concept map.
    /// </summary>
    [Required]
    public string UserId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the user who created this concept map.
    /// </summary>
    [ForeignKey(nameof(UserId))]
    public ApplicationUser User { get; set; } = null!;

    /// <summary>
    /// Timestamp when the concept map was created (auto-populated).
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Timestamp when the concept map was last updated (auto-populated).
    /// </summary>
    public DateTime UpdatedAt { get; set; }
}
