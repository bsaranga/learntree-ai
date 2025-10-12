namespace learntree.application.DTOs.Authentication;

public record LoginResponse
{
    public required string Message { get; init; }
    public string? AccessToken { get; init; }
    public string? RefreshToken { get; init; }
    public DateTime? ExpiresAt { get; init; }
}
