using System;

namespace learntree.infrastructure;

public class RefreshToken
{
    public Guid Id { get; set; }

    public string UserId { get; set; } = null!;

    public ApplicationUser User { get; set; } = null!;

    /// <summary>
    /// The hashed token value for security
    /// </summary>
    public string TokenHash { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime ExpiresAt { get; set; }

    /// <summary>
    /// When the token was revoked (null if still valid)
    /// </summary>
    public DateTime? RevokedAt { get; set; }

    /// <summary>
    /// Reason for revocation (e.g., "Logout", "Password Changed", "Replaced by new token")
    /// </summary>
    public string? RevokedReason { get; set; }

    /// <summary>
    /// If this token was used to create a new token (token rotation)
    /// </summary>
    public Guid? ReplacedByTokenId { get; set; }

    public bool IsExpired => DateTime.UtcNow >= ExpiresAt;

    public bool IsRevoked => RevokedAt.HasValue;

    public bool IsActive => !IsRevoked && !IsExpired;
}
