using System.ComponentModel.DataAnnotations;

namespace learntree.application.DTOs.Authentication;

public class ExternalLoginRequest
{
    [Required]
    public required string Provider { get; set; }

    public string? ReturnUrl { get; set; }
}
