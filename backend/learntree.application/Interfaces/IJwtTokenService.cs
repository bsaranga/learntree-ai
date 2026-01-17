namespace learntree.application.Interfaces;

public interface IJwtTokenService
{
    /// <summary>
    /// Generates a JWT access token for the specified user
    /// </summary>
    string GenerateAccessToken(string userId, string email, IList<string> roles);

    /// <summary>
    /// Generates a cryptographically secure refresh token
    /// </summary>
    string GenerateRefreshToken();

    /// <summary>
    /// Validates a JWT access token and returns the user ID if valid
    /// </summary>
    string? ValidateAccessToken(string token);

    /// <summary>
    /// Generates a short-lived JWT token for WebSocket connections (30 seconds)
    /// </summary>
    string GenerateWebSocketToken(string userId, string email);

    /// <summary>
    /// Validates a WebSocket JWT token and returns the user ID if valid
    /// </summary>
    string? ValidateWebSocketToken(string token);
}
