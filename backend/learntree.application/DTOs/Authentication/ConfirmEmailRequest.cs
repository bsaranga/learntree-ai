namespace learntree.application.DTOs.Authentication;

public record ConfirmEmailRequest
{
    public required string UserId { get; init; }
    public required string Code { get; init; }
    public string? ChangedEmail { get; init; }
}
