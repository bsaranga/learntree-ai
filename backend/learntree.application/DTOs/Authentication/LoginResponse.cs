namespace learntree.application.DTOs.Authentication;

public record LoginResponse
{
    public required string Message { get; init; }
    public required string Email { get; init; }
    public required bool IsEmailConfirmed { get; init; }
}
