using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// A single message in a conversation (user or assistant).
/// </summary>
public class ConversationMessage : IAuditableEntity
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the message.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    /// <summary>
    /// Parent conversation ID.
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConversationId { get; set; } = null!;

    /// <summary>
    /// Navigation property to the conversation.
    /// </summary>
    [ForeignKey(nameof(ConversationId))]
    public Conversation Conversation { get; set; } = null!;

    /// <summary>
    /// Message role: "user", "assistant", or "system".
    /// </summary>
    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = null!;

    /// <summary>
    /// Message content (markdown supported).
    /// </summary>
    [Required]
    public string Content { get; set; } = null!;

    /// <summary>
    /// Sequence number within conversation (for ordering).
    /// </summary>
    public int SequenceNumber { get; set; }

    /// <summary>
    /// Metadata (retrieval stats, timing, etc.) stored as JSON.
    /// </summary>
    [Column(TypeName = "jsonb")]
    public string? Metadata { get; set; }

    /// <summary>
    /// Timestamp when the message was created (auto-populated).
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Timestamp when the message was last updated (auto-populated).
    /// </summary>
    public DateTime UpdatedAt { get; set; }
}
