namespace learntree.application.DTOs.Authentication;

public class ExternalLoginCallbackRequest
{
    public string? ReturnUrl { get; set; }
    public string? RemoteError { get; set; }
}
