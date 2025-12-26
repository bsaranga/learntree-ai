using Microsoft.AspNetCore.Identity;

namespace learntree.domain;

public class ApplicationUser : IdentityUser
{
    public string? ProfilePictureUrl { get; set; }
}
