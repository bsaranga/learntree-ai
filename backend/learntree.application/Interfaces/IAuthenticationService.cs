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
    /// Handles callback from external login provider and automatically links or creates account
    /// </summary>
    Task<ExternalLoginResponse> HandleExternalLoginCallbackAsync(ExternalLoginCallbackRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Refreshes the authentication cookie using a valid refresh token
    /// </summary>
    Task<RefreshTokenResponse> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Generates a short-lived token for WebSocket connections
    /// </summary>
    Task<WebSocketTokenResponse> GetWebSocketTokenAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Refreshes an existing WebSocket token if still valid
    /// </summary>
    Task<WebSocketTokenResponse> RefreshWebSocketTokenAsync(string currentToken, CancellationToken cancellationToken = default);
}
