using learntree.application.DTOs.Authentication;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace learntree.api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthenticationController : ControllerBase
{
    private readonly learntree.application.Interfaces.IAuthenticationService _authenticationService;
    private readonly ILogger<AuthenticationController> _logger;

    public AuthenticationController(
        learntree.application.Interfaces.IAuthenticationService authenticationService,
        ILogger<AuthenticationController> logger)
    {
        _authenticationService = authenticationService;
        _logger = logger;
    }

    /// <summary>
    /// Register a new user
    /// </summary>
    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await _authenticationService.RegisterAsync(request, cancellationToken);

            if (!result)
            {
                return BadRequest(new { message = "Registration failed" });
            }

            return Ok(new { message = "Registration successful. Please check your email to confirm your account." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during registration");
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Login with email and password
    /// </summary>
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var response = await _authenticationService.LoginAsync(request, cancellationToken);
            return Ok(response);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning(ex, "Login failed for {Email}", request.Email);
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during login");
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Logout current user
    /// </summary>
    [HttpPost("logout")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Logout(CancellationToken cancellationToken)
    {
        await _authenticationService.LogoutAsync(cancellationToken);
        return Ok(new { message = "Logged out successfully" });
    }

    /// <summary>
    /// Confirm email address
    /// </summary>
    [HttpPost("confirm-email")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailRequest request, CancellationToken cancellationToken)
    {
        var result = await _authenticationService.ConfirmEmailAsync(request, cancellationToken);

        if (!result)
        {
            return BadRequest(new { message = "Email confirmation failed" });
        }

        return Ok(new { message = "Email confirmed successfully" });
    }

    /// <summary>
    /// Resend confirmation email
    /// </summary>
    [HttpPost("resend-confirmation-email")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> ResendConfirmationEmail([FromBody] ResendConfirmationEmailRequest request, CancellationToken cancellationToken)
    {
        await _authenticationService.ResendConfirmationEmailAsync(request, cancellationToken);
        return Ok(new { message = "Confirmation email sent" });
    }

    /// <summary>
    /// Request password reset
    /// </summary>
    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request, CancellationToken cancellationToken)
    {
        await _authenticationService.ForgotPasswordAsync(request, cancellationToken);
        return Ok(new { message = "If the email exists, a password reset code has been sent" });
    }

    /// <summary>
    /// Reset password with code
    /// </summary>
    [HttpPost("reset-password")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request, CancellationToken cancellationToken)
    {
        var result = await _authenticationService.ResetPasswordAsync(request, cancellationToken);

        if (!result)
        {
            return BadRequest(new { message = "Password reset failed" });
        }

        return Ok(new { message = "Password reset successfully" });
    }

    /// <summary>
    /// Get current user information
    /// </summary>
    [HttpGet("user-info")]
    [Authorize]
    [ProducesResponseType(typeof(UserInfoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetUserInfo(CancellationToken cancellationToken)
    {
        var userInfo = await _authenticationService.GetUserInfoAsync(cancellationToken);

        if (userInfo == null)
        {
            return Unauthorized();
        }

        return Ok(userInfo);
    }

    /// <summary>
    /// Initiate external login (Google, etc.)
    /// </summary>
    [HttpGet("external-login")]
    [AllowAnonymous]
    public IActionResult ExternalLogin([FromQuery] string provider, [FromQuery] string? returnUrl)
    {
        var redirectUrl = Url.Action(nameof(ExternalLoginCallback), "Authentication", new { returnUrl }, Request.Scheme);
        var properties = new AuthenticationProperties
        {
            RedirectUri = redirectUrl,
            Items = { { "scheme", provider } }
        };

        return Challenge(properties, provider);
    }

    /// <summary>
    /// Handle external login callback
    /// </summary>
    [HttpGet("external-login-callback")]
    [AllowAnonymous]
    public async Task<IActionResult> ExternalLoginCallback([FromQuery] string? returnUrl, [FromQuery] string? remoteError, CancellationToken cancellationToken)
    {
        var frontendUrl = "https://localhost:3000";

        try
        {
            var request = new ExternalLoginCallbackRequest
            {
                ReturnUrl = returnUrl,
                RemoteError = remoteError
            };

            var response = await _authenticationService.HandleExternalLoginCallbackAsync(request, cancellationToken);

            // Successful login, redirect to return URL or dashboard
            var successUrl = !string.IsNullOrEmpty(returnUrl)
                ? $"{frontendUrl}{returnUrl}"
                : $"{frontendUrl}/dashboard";

            return Redirect(successUrl);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during external login callback");
            var errorUrl = $"{frontendUrl}/login?error={Uri.EscapeDataString(ex.Message)}";
            return Redirect(errorUrl);
        }
    }

    /// <summary>
    /// Refresh access token using refresh token from cookie
    /// </summary>
    [HttpPost("refresh")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(RefreshTokenResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> RefreshToken(CancellationToken cancellationToken)
    {
        try
        {
            // The refresh token is read from cookie by the service
            var response = await _authenticationService.RefreshTokenAsync(new RefreshTokenRequest(), cancellationToken);
            return Ok(response);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning(ex, "Refresh token failed");
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during token refresh");
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Get a short-lived token for WebSocket connections
    /// </summary>
    [HttpGet("ws-token")]
    [Authorize]
    [ProducesResponseType(typeof(WebSocketTokenResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetWebSocketToken(CancellationToken cancellationToken)
    {
        try
        {
            var response = await _authenticationService.GetWebSocketTokenAsync(cancellationToken);
            return Ok(response);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning(ex, "WebSocket token request failed");
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting WebSocket token");
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Refresh a WebSocket token before it expires
    /// </summary>
    [HttpPost("ws-token/refresh")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(WebSocketTokenResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> RefreshWebSocketToken([FromBody] RefreshWebSocketTokenRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var response = await _authenticationService.RefreshWebSocketTokenAsync(request.Token, cancellationToken);
            return Ok(response);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning(ex, "WebSocket token refresh failed");
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error refreshing WebSocket token");
            return BadRequest(new { message = ex.Message });
        }
    }

}
