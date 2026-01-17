using learntree.application.DTOs.Authentication;
using learntree.application.Interfaces;
using learntree.domain;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.Security.Cryptography;

namespace learntree.infrastructure.Services.Authentication;

public class AuthenticationService : IAuthenticationService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IEmailSender<ApplicationUser> _emailSender;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly ApplicationDbContext _dbContext;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IConfiguration _configuration;

    public AuthenticationService(
        UserManager<ApplicationUser> userManager,
        IEmailSender<ApplicationUser> emailSender,
        IHttpContextAccessor httpContextAccessor,
        ApplicationDbContext dbContext,
        IJwtTokenService jwtTokenService,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _emailSender = emailSender;
        _httpContextAccessor = httpContextAccessor;
        _dbContext = dbContext;
        _jwtTokenService = jwtTokenService;
        _configuration = configuration;
    }

    public async Task<bool> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email
        };

        var result = await _userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
        {
            return false;
        }

        // Send confirmation email
        var code = await _userManager.GenerateEmailConfirmationTokenAsync(user);
        await _emailSender.SendConfirmationLinkAsync(user, request.Email, code);

        return true;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Verify password
        var passwordValid = await _userManager.CheckPasswordAsync(user, request.Password);
        if (!passwordValid)
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Get user roles
        var roles = await _userManager.GetRolesAsync(user);

        // Generate JWT access token
        var accessToken = _jwtTokenService.GenerateAccessToken(user.Id, user.Email!, roles);

        // Generate refresh token
        var (refreshTokenEntity, refreshToken) = await CreateRefreshTokenAsync(user, cancellationToken);

        // Set tokens as HTTP-only cookies
        SetAuthCookies(accessToken, refreshToken, refreshTokenEntity.ExpiresAt);

        return new LoginResponse
        {
            Message = "Logged in successfully",
            Email = user.Email!,
            IsEmailConfirmed = user.EmailConfirmed
        };
    }

    public async Task LogoutAsync(CancellationToken cancellationToken = default)
    {
        var httpContext = _httpContextAccessor.HttpContext;

        if (httpContext?.User?.Identity?.IsAuthenticated == true)
        {
            var user = await _userManager.GetUserAsync(httpContext.User);

            if (user != null)
            {
                // Revoke all active refresh tokens for this user
                var activeTokens = await _dbContext.RefreshTokens
                    .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null)
                    .ToListAsync(cancellationToken);

                foreach (var token in activeTokens)
                {
                    token.RevokedAt = DateTime.UtcNow;
                    token.RevokedReason = "Logout";
                }

                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        // Clear auth cookies
        ClearAuthCookies();
    }

    public async Task<bool> ConfirmEmailAsync(ConfirmEmailRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByIdAsync(request.UserId);

        if (user == null)
        {
            return false;
        }

        var result = await _userManager.ConfirmEmailAsync(user, request.Code);

        return result.Succeeded;
    }

    public async Task<bool> ResendConfirmationEmailAsync(ResendConfirmationEmailRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null)
        {
            // Don't reveal that the user doesn't exist
            return true;
        }

        if (user.EmailConfirmed)
        {
            // Email already confirmed
            return true;
        }

        var code = await _userManager.GenerateEmailConfirmationTokenAsync(user);
        await _emailSender.SendConfirmationLinkAsync(user, request.Email, code);

        return true;
    }

    public async Task<bool> ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null || !user.EmailConfirmed)
        {
            // Don't reveal that the user doesn't exist or is not confirmed
            return true;
        }

        var code = await _userManager.GeneratePasswordResetTokenAsync(user);
        await _emailSender.SendPasswordResetCodeAsync(user, request.Email, code);

        return true;
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null)
        {
            return false;
        }

        var result = await _userManager.ResetPasswordAsync(user, request.ResetCode, request.NewPassword);

        return result.Succeeded;
    }

    public async Task<UserInfoResponse?> GetUserInfoAsync(CancellationToken cancellationToken = default)
    {
        var httpContext = _httpContextAccessor.HttpContext;

        if (httpContext?.User?.Identity?.IsAuthenticated != true)
        {
            return null;
        }

        var user = await _userManager.GetUserAsync(httpContext.User);

        if (user == null)
        {
            return null;
        }

        return new UserInfoResponse
        {
            Email = user.Email ?? string.Empty,
            IsEmailConfirmed = user.EmailConfirmed,
            ProfilePictureUrl = user.ProfilePictureUrl
        };
    }

    public Task<string> InitiateExternalLoginAsync(ExternalLoginRequest request, CancellationToken cancellationToken = default)
    {
        // External login is handled by the controller Challenge method
        // This method is kept for interface compatibility
        var redirectUrl = request.ReturnUrl ?? "/";
        return Task.FromResult($"/api/Authentication/external-login-challenge?provider={request.Provider}&returnUrl={redirectUrl}");
    }

    public async Task<ExternalLoginResponse> HandleExternalLoginCallbackAsync(ExternalLoginCallbackRequest request, CancellationToken cancellationToken = default)
    {
        if (request.RemoteError != null)
        {
            throw new InvalidOperationException($"Error from external provider: {request.RemoteError}");
        }

        var httpContext = _httpContextAccessor.HttpContext;
        if (httpContext == null)
        {
            throw new InvalidOperationException("HTTP context not available");
        }

        // Get external login info from the authentication middleware
        var info = await Microsoft.AspNetCore.Authentication.AuthenticationHttpContextExtensions
            .AuthenticateAsync(httpContext, IdentityConstants.ExternalScheme);

        if (info?.Principal == null)
        {
            throw new InvalidOperationException("Error loading external login information");
        }

        var email = info.Principal.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
        {
            throw new InvalidOperationException("Email claim not received from external provider");
        }

        var loginProvider = info.Properties?.Items[".AuthScheme"] ?? "Unknown";
        var providerKey = info.Principal.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

        if (string.IsNullOrEmpty(providerKey))
        {
            throw new InvalidOperationException("Provider key not found");
        }

        // Extract profile picture URL from claims (Google provides this as "picture" claim)
        var profilePictureUrl = info.Principal.FindFirst("picture")?.Value;

        // Try to find user by external login
        var user = await _userManager.FindByLoginAsync(loginProvider, providerKey);

        if (user == null)
        {
            // Check if user exists with this email
            user = await _userManager.FindByEmailAsync(email);

            if (user != null)
            {
                // Update profile picture if available
                if (!string.IsNullOrEmpty(profilePictureUrl))
                {
                    user.ProfilePictureUrl = profilePictureUrl;
                    await _userManager.UpdateAsync(user);
                }

                // Link external login to existing account
                var addLoginResult = await _userManager.AddLoginAsync(user, new UserLoginInfo(loginProvider, providerKey, loginProvider));
                if (!addLoginResult.Succeeded)
                {
                    var errors = string.Join(", ", addLoginResult.Errors.Select(e => e.Description));
                    throw new InvalidOperationException($"Failed to link external login: {errors}");
                }
            }
            else
            {
                // Create new user with external login
                user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true, // External logins are considered verified
                    ProfilePictureUrl = profilePictureUrl
                };

                var createResult = await _userManager.CreateAsync(user);
                if (!createResult.Succeeded)
                {
                    var errors = string.Join(", ", createResult.Errors.Select(e => e.Description));
                    throw new InvalidOperationException($"Failed to create user: {errors}");
                }

                var addLoginResult = await _userManager.AddLoginAsync(user, new UserLoginInfo(loginProvider, providerKey, loginProvider));
                if (!addLoginResult.Succeeded)
                {
                    var errors = string.Join(", ", addLoginResult.Errors.Select(e => e.Description));
                    throw new InvalidOperationException($"Failed to add external login: {errors}");
                }
            }
        }
        else
        {
            // User already exists with external login, update profile picture if available
            if (!string.IsNullOrEmpty(profilePictureUrl) && user.ProfilePictureUrl != profilePictureUrl)
            {
                user.ProfilePictureUrl = profilePictureUrl;
                await _userManager.UpdateAsync(user);
            }
        }

        // Get user roles
        var roles = await _userManager.GetRolesAsync(user);

        // Generate JWT access token
        var accessToken = _jwtTokenService.GenerateAccessToken(user.Id, user.Email!, roles);

        // Generate refresh token
        var refreshTokenResult = await CreateRefreshTokenAsync(user, cancellationToken);

        // External cookie is no longer needed, delete it
        httpContext.Response.Cookies.Delete("external_auth");

        // Set tokens as HTTP-only cookies
        SetAuthCookies(accessToken, refreshTokenResult.Token, refreshTokenResult.Entity.ExpiresAt);

        return new ExternalLoginResponse
        {
            Message = "Logged in successfully with " + loginProvider,
            Email = user.Email!,
            IsEmailConfirmed = user.EmailConfirmed
        };
    }

    public async Task<RefreshTokenResponse> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default)
    {
        // Get refresh token from cookie instead of request body
        var httpContext = _httpContextAccessor.HttpContext;
        var refreshTokenFromCookie = httpContext?.Request.Cookies["refresh_token"];

        if (string.IsNullOrEmpty(refreshTokenFromCookie))
        {
            throw new UnauthorizedAccessException("Refresh token not found");
        }

        // Hash the incoming token to compare with stored hash
        var tokenHash = HashToken(refreshTokenFromCookie);

        // Find the refresh token in the database
        var refreshToken = await _dbContext.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash, cancellationToken);

        if (refreshToken == null)
        {
            throw new UnauthorizedAccessException("Invalid refresh token");
        }

        // Validate the token
        if (!refreshToken.IsActive)
        {
            throw new UnauthorizedAccessException("Refresh token is no longer valid");
        }

        var user = refreshToken.User;

        // Get user roles
        var roles = await _userManager.GetRolesAsync(user);

        // Generate new JWT access token
        var accessToken = _jwtTokenService.GenerateAccessToken(user.Id, user.Email!, roles);

        // Implement token rotation: revoke old token and create a new one
        var (newRefreshTokenEntity, newRefreshToken) = await CreateRefreshTokenAsync(user, cancellationToken);

        // Revoke the old token
        refreshToken.RevokedAt = DateTime.UtcNow;
        refreshToken.RevokedReason = "Replaced by new token";
        refreshToken.ReplacedByTokenId = newRefreshTokenEntity.Id;
        await _dbContext.SaveChangesAsync(cancellationToken);

        // Set new tokens as HTTP-only cookies
        SetAuthCookies(accessToken, newRefreshToken, newRefreshTokenEntity.ExpiresAt);

        return new RefreshTokenResponse
        {
            Message = "Token refreshed successfully",
            Email = user.Email!,
            IsEmailConfirmed = user.EmailConfirmed
        };
    }

    // Helper method to generate a refresh token
    private async Task<(RefreshToken Entity, string Token)> CreateRefreshTokenAsync(ApplicationUser user, CancellationToken cancellationToken = default)
    {
        // Generate a cryptographically secure random token
        var token = _jwtTokenService.GenerateRefreshToken();

        // Hash the token before storing
        var tokenHash = HashToken(token);

        var refreshToken = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = tokenHash,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(7), // Refresh token valid for 7 days
        };

        _dbContext.RefreshTokens.Add(refreshToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return (refreshToken, token);
    }

    // Helper method to hash tokens using SHA256
    private static string HashToken(string token)
    {
        using var sha256 = SHA256.Create();
        var tokenBytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hashBytes = sha256.ComputeHash(tokenBytes);
        return Convert.ToBase64String(hashBytes);
    }

    // Helper method to set authentication cookies
    private void SetAuthCookies(string accessToken, string refreshToken, DateTime refreshTokenExpiry)
    {
        var httpContext = _httpContextAccessor.HttpContext;
        if (httpContext == null) return;

        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = "/"
        };

        // Access token cookie (expires in 15 minutes)
        httpContext.Response.Cookies.Append("access_token", accessToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = "/",
            Expires = DateTimeOffset.UtcNow.AddMinutes(15)
        });

        // Refresh token cookie (expires in 7 days)
        httpContext.Response.Cookies.Append("refresh_token", refreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = "/",
            Expires = refreshTokenExpiry
        });
    }

    // Helper method to clear authentication cookies
    private void ClearAuthCookies()
    {
        var httpContext = _httpContextAccessor.HttpContext;
        if (httpContext == null) return;

        httpContext.Response.Cookies.Delete("access_token");
        httpContext.Response.Cookies.Delete("refresh_token");
    }

    public async Task<WebSocketTokenResponse> GetWebSocketTokenAsync(CancellationToken cancellationToken = default)
    {
        var httpContext = _httpContextAccessor.HttpContext;
        if (httpContext?.User?.Identity?.IsAuthenticated != true)
        {
            throw new UnauthorizedAccessException("User is not authenticated");
        }

        var userId = httpContext.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        var email = httpContext.User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;

        if (string.IsNullOrEmpty(userId) || string.IsNullOrEmpty(email))
        {
            throw new UnauthorizedAccessException("User claims not found");
        }

        var token = _jwtTokenService.GenerateWebSocketToken(userId, email);
        var expiresInSeconds = int.Parse(_configuration["Jwt:WebSocketTokenExpirationSeconds"] ?? "30");

        return await Task.FromResult(new WebSocketTokenResponse
        {
            Token = token,
            ExpiresInSeconds = expiresInSeconds
        });
    }

    public async Task<WebSocketTokenResponse> RefreshWebSocketTokenAsync(string currentToken, CancellationToken cancellationToken = default)
    {
        // Validate the current WebSocket token
        var userId = _jwtTokenService.ValidateWebSocketToken(currentToken);

        if (string.IsNullOrEmpty(userId))
        {
            throw new UnauthorizedAccessException("Invalid or expired WebSocket token");
        }

        // Get user from database
        var user = await _userManager.FindByIdAsync(userId);

        if (user == null || !user.EmailConfirmed)
        {
            throw new UnauthorizedAccessException("User not found or email not confirmed");
        }

        // Generate a new WebSocket token
        var newToken = _jwtTokenService.GenerateWebSocketToken(user.Id, user.Email!);
        var expiresInSeconds = int.Parse(_configuration["Jwt:WebSocketTokenExpirationSeconds"] ?? "30");

        return new WebSocketTokenResponse
        {
            Token = newToken,
            ExpiresInSeconds = expiresInSeconds
        };
    }
}
