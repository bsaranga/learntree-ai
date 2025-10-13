using System.ComponentModel.DataAnnotations;

namespace learntree.application.DTOs.Authentication;

public class ExternalLoginResponse
{
    [Required]
    public required string Message { get; set; }
}
