using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a knowledge graph created by a user.
/// </summary>
public class KnowledgeGraph : IAuditableEntity
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the knowledge graph.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Name of the knowledge graph.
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
    public KnowledgeGraphMetadata Metadata { get; set; } = null!;

    /// <summary>
    /// Foreign key to the user who created this knowledge graph.
    /// </summary>
    [Required]
    public string UserId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the user who created this knowledge graph.
    /// </summary>
    [ForeignKey(nameof(UserId))]
    public ApplicationUser User { get; set; } = null!;

    /// <summary>
    /// Timestamp when the knowledge graph was created (auto-populated).
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Timestamp when the knowledge graph was last updated (auto-populated).
    /// </summary>
    public DateTime UpdatedAt { get; set; }
}
