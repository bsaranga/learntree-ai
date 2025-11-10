namespace learntree.application.DTOs.Authentication;

public record UserInfoResponse
{
    public required string Email { get; init; }
    public required bool IsEmailConfirmed { get; init; }
    public string? ProfilePictureUrl { get; init; }
}
