using learntree.application.DTOs.Authentication;

namespace learntree.application.Interfaces;

public interface IAuthenticationService
{
    /// <summary>
    /// Registers a new user with email and password
    /// </summary>
    Task<bool> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Authenticates a user and creates a session (cookie)
    /// </summary>
    Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Logs out the current user
    /// </summary>
    Task LogoutAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Confirms user email with code
    /// </summary>
    Task<bool> ConfirmEmailAsync(ConfirmEmailRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Resends email confirmation code
    /// </summary>
    Task<bool> ResendConfirmationEmailAsync(ResendConfirmationEmailRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Initiates password reset flow
    /// </summary>
    Task<bool> ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Resets user password with reset code
    /// </summary>
    Task<bool> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Gets information about the currently authenticated user
    /// </summary>
    Task<UserInfoResponse?> GetUserInfoAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Initiates external login (Google, etc.)
    /// </summary>
    Task<string> InitiateExternalLoginAsync(ExternalLoginRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Handles callback from external login provider and creates session or returns account linking info
    /// </summary>
    Task<ExternalLoginResponse> HandleExternalLoginCallbackAsync(ExternalLoginCallbackRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Links an external login to an existing user account after password verification
    /// </summary>
    Task<bool> LinkExternalLoginAsync(LinkExternalLoginRequest request, CancellationToken cancellationToken = default);
}
