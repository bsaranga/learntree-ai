using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Pgvector;

namespace learntree.domain;

/// <summary>
/// Embedding chunk for conversation messages.
/// Messages are chunked as Q+A pairs for better retrieval coherence.
/// </summary>
public class MessageEmbeddingChunk
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the chunk.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    /// <summary>
    /// The conversation this chunk belongs to.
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
    /// The CG node ID (for node conversations) or NULL (for root).
    /// Denormalized for efficient filtering.
    /// </summary>
    [MaxLength(36)]
    public string? CgNodeId { get; set; }

    /// <summary>
    /// The Concept Graph ID (for scoping searches).
    /// </summary>
    [Required]
    [MaxLength(36)]
    public string ConceptGraphId { get; set; } = null!;

    /// <summary>
    /// IDs of messages included in this chunk.
    /// Typically a user message + assistant response pair.
    /// Stored as JSON array: ["msg-id-1", "msg-id-2"]
    /// </summary>
    [Required]
    [Column(TypeName = "jsonb")]
    public string MessageIds { get; set; } = "[]";

    /// <summary>
    /// The chunk content (formatted Q+A text).
    /// </summary>
    [Required]
    public string Content { get; set; } = null!;

    /// <summary>
    /// Chunk index within the conversation.
    /// </summary>
    public int ChunkIndex { get; set; }

    /// <summary>
    /// Timestamp of the most recent message in chunk (for recency scoring).
    /// </summary>
    public DateTime ChunkTimestamp { get; set; }

    /// <summary>
    /// The embedding vector (stored in pgvector).
    /// Using 1536 dimensions for OpenAI text-embedding-3-small compatibility.
    /// </summary>
    [Required]
    public Vector Embedding { get; set; } = null!;

    /// <summary>
    /// Timestamp when the chunk was created.
    /// </summary>
    public DateTime CreatedAt { get; set; }
}
