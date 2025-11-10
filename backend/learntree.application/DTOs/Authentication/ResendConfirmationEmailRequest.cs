namespace learntree.application.DTOs.Authentication;

public record ResendConfirmationEmailRequest
{
    public required string Email { get; init; }
}
