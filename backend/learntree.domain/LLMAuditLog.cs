using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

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
    /// Request duration in milliseconds
    /// </summary>
    public int DurationMs { get; set; }

    /// <summary>
    /// HTTP status code of the response
    /// </summary>
    public int StatusCode { get; set; }

    /// <summary>
    /// Whether the request was successful
    /// </summary>
    [NotMapped]
    public bool IsSuccess => StatusCode >= 200 && StatusCode < 300;

    /// <summary>
    /// Error message if the request failed
    /// </summary>
    [MaxLength(2000)]
    public string? ErrorMessage { get; set; }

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

    /// <summary>
    /// When the request was initiated
    /// </summary>
    public DateTime RequestedAt { get; set; }

    /// <summary>
    /// When the response was received
    /// </summary>
    public DateTime? CompletedAt { get; set; }
}
