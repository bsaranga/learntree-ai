using System.ComponentModel.DataAnnotations;

namespace learntree.application.DTOs.Authentication;

public class LinkExternalLoginRequest
{
    [Required]
    public required string Email { get; set; }

    [Required]
    public required string Password { get; set; }

    [Required]
    public required string Provider { get; set; }
}
