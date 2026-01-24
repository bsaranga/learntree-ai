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
    /// Token count of this message (for context budgeting).
    /// </summary>
    public int TokenCount { get; set; }

    /// <summary>
    /// For assistant messages: IDs of CG nodes cited in the response.
    /// Stored as JSON array: ["node-id-1", "node-id-2"]
    /// </summary>
    [Column(TypeName = "jsonb")]
    public string? CitedNodeIds { get; set; }

    /// <summary>
    /// For assistant messages: confidence level of the response ("high", "medium", "low").
    /// </summary>
    [MaxLength(20)]
    public string? Confidence { get; set; }

    /// <summary>
    /// User feedback on assistant messages: "positive", "negative", or null.
    /// </summary>
    [MaxLength(20)]
    public string? Feedback { get; set; }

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
