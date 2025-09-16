using System.Text.Json.Serialization;

namespace bff.Models;

public class ApplicationUser
{
    public string? Sid { get; set; }
    public string? Sub { get; set; }
    public string? Email { get; set; }

    [JsonPropertyName("email_verified")]
    public bool? EmailVerified { get; set; }
    public string? Name { get; set; }
    public long CreatedAt { get; set; }
}
