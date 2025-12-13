using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace learntree.domain;

/// <summary>
/// Represents pricing information for an LLM model.
/// Uses ModelName + ModelProvider as composite primary key.
/// </summary>
public class ModelPricing : IAuditableEntity
{
    /// <summary>
    /// Name of the model (e.g., "gpt-4", "claude-3-opus").
    /// Part of composite primary key.
    /// </summary>
    [Required]
    [MaxLength(100)]
    public string ModelName { get; set; } = null!;

    /// <summary>
    /// Provider of the model (e.g., "OpenAI", "Anthropic").
    /// Part of composite primary key.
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
}
