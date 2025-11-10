using System.ComponentModel.DataAnnotations;

namespace learntree.application.DTOs.Authentication;

public class ExternalLoginResponse
{
    [Required]
    public required string Message { get; set; }

    [Required]
    public required string Email { get; set; }

    public required bool IsEmailConfirmed { get; set; }
}
