namespace learntree.application.DTOs.Authentication;

public record RefreshWebSocketTokenRequest
{
    public required string Token { get; init; }
}
