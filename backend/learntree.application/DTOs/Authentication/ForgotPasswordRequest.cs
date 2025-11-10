namespace learntree.application.DTOs.Authentication;

public record ForgotPasswordRequest
{
    public required string Email { get; init; }
}
