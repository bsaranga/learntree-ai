using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using learntree.domain;

namespace learntree.infrastructure;

public class LLMAuditLog
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public string UserId { get; set; } = null!;

    [ForeignKey(nameof(UserId))]
    public ApplicationUser User { get; set; } = null!;

    /// <summary>
    /// The API endpoint that triggered this LLM call (e.g., "/api/llm/generate")
    /// </summary>
    [Required]
    [MaxLength(512)]
    public string Endpoint { get; set; } = null!;

    /// <summary>
    /// HTTP method used (GET, POST, etc.)
    /// </summary>
    [Required]
    [MaxLength(10)]
    public string HttpMethod { get; set; } = null!;

    /// <summary>
    /// The LLM model used for this request (e.g., "gpt-4", "claude-3")
    /// </summary>
    [MaxLength(100)]
    public string? Model { get; set; }

    /// <summary>
    /// Navigation property to the ModelPricing entity
    /// </summary>
    [ForeignKey(nameof(Model))]
    public ModelPricing? ModelPricing { get; set; }

    /// <summary>
    /// Number of input tokens consumed
    /// </summary>
    public int InputTokens { get; set; }

    /// <summary>
    /// Number of output tokens generated
    /// </summary>
    public int OutputTokens { get; set; }

    /// <summary>
    /// Total tokens (input + output)
    /// </summary>
    [NotMapped]
    public int TotalTokens => InputTokens + OutputTokens;

    /// <summary>
    /// Cost in USD for this request (calculated based on model pricing)
    /// </summary>
    [Column(TypeName = "decimal(18,8)")]
    public decimal Cost { get; set; }

    /// <summary>
    /// Client IP address
    /// </summary>
    [MaxLength(45)]
    public string? IpAddress { get; set; }

    /// <summary>
    /// User agent string
    /// </summary>
    [MaxLength(512)]
    public string? UserAgent { get; set; }

    /// <summary>
    /// Correlation ID for request tracing
    /// </summary>
    [MaxLength(64)]
    public string? CorrelationId { get; set; }
}
