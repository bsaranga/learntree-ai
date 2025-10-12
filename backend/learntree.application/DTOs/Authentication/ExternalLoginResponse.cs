using System.ComponentModel.DataAnnotations;

namespace learntree.application.DTOs.Authentication;

public class ExternalLoginResponse
{
    [Required]
    public required string Message { get; set; }

    public bool RequiresAccountLinking { get; set; }

    public string? Email { get; set; }

    public string? Provider { get; set; }
}
