using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents a conversation thread, either at root level (entire CG) or node level (single concept).
/// </summary>
public class Conversation : IAuditableEntity
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the conversation.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    /// <summary>
    /// The Concept Graph this conversation belongs to.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConceptGraphId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the Concept Graph.
    /// </summary>
    [ForeignKey(nameof(ConceptGraphId))]
    public ConceptGraph ConceptGraph { get; set; } = null!;

    /// <summary>
    /// The CG node this conversation is scoped to.
    /// NULL = root conversation (entire CG scope).
    /// </summary>
    [MaxLength(36)]
    public string? CgNodeId { get; set; }

    /// <summary>
    /// Conversation type for querying: "root" or "node".
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Type { get; set; } = "root";

    /// <summary>
    /// Optional title (auto-generated from first message or user-defined).
    /// </summary>
    [MaxLength(255)]
    public string? Title { get; set; }

    /// <summary>
    /// Summary of the conversation (periodically updated for long conversations).
    /// Used for context compression.
    /// </summary>
    public string? Summary { get; set; }

    /// <summary>
    /// Total message count (for pagination/stats).
    /// </summary>
    public int MessageCount { get; set; } = 0;

    /// <summary>
    /// Timestamp of the last message.
    /// </summary>
    public DateTime? LastMessageAt { get; set; }

    /// <summary>
    /// Navigation property to messages.
    /// </summary>
    public ICollection<ConversationMessage> Messages { get; set; } = new List<ConversationMessage>();

    /// <summary>
    /// Timestamp when the conversation was created (auto-populated).
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Timestamp when the conversation was last updated (auto-populated).
    /// </summary>
    public DateTime UpdatedAt { get; set; }
}
