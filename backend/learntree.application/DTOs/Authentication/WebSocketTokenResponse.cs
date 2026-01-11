namespace learntree.application.DTOs.Authentication;

public record WebSocketTokenResponse
{
    public required string Token { get; init; }
    public required int ExpiresInSeconds { get; init; }
}
