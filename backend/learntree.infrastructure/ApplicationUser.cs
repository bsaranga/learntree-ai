using System;
using Microsoft.AspNetCore.Identity;

namespace learntree.infrastructure;

public class ApplicationUser : IdentityUser
{
    public string? ProfilePictureUrl { get; set; }
}
