using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents pricing information for an LLM model.
/// </summary>
public class ModelPricing : IAuditableEntity
{
    /// <summary>
    /// Unique identifier (UUIDv4) for the pricing record.
    /// </summary>
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = null!;

    /// <summary>
    /// Name of the model (e.g., "gpt-4", "claude-3-opus").
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string ModelName { get; set; } = null!;

    /// <summary>
    /// Provider of the model (e.g., "OpenAI", "Anthropic").
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string ModelProvider { get; set; } = null!;

    /// <summary>
    /// Cost in USD per million input tokens.
    /// </summary>
    [Required]
    [Column(TypeName = "decimal(18,6)")]
    public decimal InputPricePerMillionTokens { get; set; }

    /// <summary>
    /// Cost in USD per million output tokens.
    /// </summary>
    [Required]
    [Column(TypeName = "decimal(18,6)")]
    public decimal OutputPricePerMillionTokens { get; set; }

    /// <summary>
    /// Cost in USD per million input tokens for batch processing.
    /// </summary>
    [Column(TypeName = "decimal(18,6)")]
    public decimal? InputBatchPricePerMillionTokens { get; set; }

    /// <summary>
    /// Cost in USD per million output tokens for batch processing.
    /// </summary>
    [Column(TypeName = "decimal(18,6)")]
    public decimal? OutputBatchPricePerMillionTokens { get; set; }

    /// <summary>
    /// Whether this model pricing is enabled for use.
    /// </summary>
    [Required]
    public bool Enabled { get; set; } = true;

    /// <summary>
    /// Timestamp when the pricing record was created (auto-populated).
    /// </summary>
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Timestamp when the pricing record was last updated (auto-populated).
    /// </summary>
    public DateTime UpdatedAt { get; set; }

    /// <summary>
    /// SHA256 hash of the source JSON file used to seed this record.
    /// Used to detect changes and avoid unnecessary updates.
    /// </summary>
    [MaxLength(64)]
    public string? SourceFileHash { get; set; }
}
