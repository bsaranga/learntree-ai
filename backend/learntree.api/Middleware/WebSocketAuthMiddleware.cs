using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace learntree.api.Middleware;

/// <summary>
/// Middleware to handle WebSocket token authentication separately from regular JWT authentication.
/// WebSocket tokens use a different secret key and have shorter expiration times.
/// </summary>
public class WebSocketAuthMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _configuration;
    private readonly ILogger<WebSocketAuthMiddleware> _logger;

    public WebSocketAuthMiddleware(
        RequestDelegate next,
        IConfiguration configuration,
        ILogger<WebSocketAuthMiddleware> logger)
    {
        _next = next;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // Only handle WebSocket paths
        if (context.WebSockets.IsWebSocketRequest && context.Request.Path.StartsWithSegments("/ws"))
        {
            var token = context.Request.Query["access_token"].FirstOrDefault();

            if (!string.IsNullOrEmpty(token))
            {
                try
                {
                    // Validate WebSocket token using the WebSocket secret key
                    var tokenHandler = new JwtSecurityTokenHandler();
                    var jwtWebSocketSecret = _configuration["Jwt:WebSocketSecret"]
                        ?? throw new InvalidOperationException("JWT WebSocket Secret not configured");
                    var jwtIssuer = _configuration["Jwt:Issuer"] ?? "LearnTreeAPI";
                    var jwtAudience = _configuration["Jwt:Audience"] ?? "LearnTreeClient";

                    var validationParameters = new TokenValidationParameters
                    {
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtWebSocketSecret)),
                        ValidateIssuer = true,
                        ValidIssuer = jwtIssuer,
                        ValidateAudience = true,
                        ValidAudience = jwtAudience,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.Zero // No tolerance for WebSocket tokens
                    };

                    var principal = tokenHandler.ValidateToken(token, validationParameters, out var validatedToken);

                    // Verify this is actually a WebSocket token
                    if (validatedToken is JwtSecurityToken jwtToken)
                    {
                        var purposeClaim = principal.FindFirst("purpose")?.Value;
                        if (purposeClaim == "websocket")
                        {
                            // Set the user principal for this request
                            context.User = principal;
                            _logger.LogDebug("WebSocket token validated successfully for user {UserId}",
                                principal.FindFirst(ClaimTypes.NameIdentifier)?.Value);
                        }
                        else
                        {
                            _logger.LogWarning("Token is not a WebSocket token (missing purpose claim)");
                        }
                    }
                }
                catch (SecurityTokenExpiredException)
                {
                    _logger.LogWarning("WebSocket token has expired");
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await context.Response.WriteAsync("WebSocket token expired");
                    return;
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "WebSocket token validation failed");
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await context.Response.WriteAsync("Invalid WebSocket token");
                    return;
                }
            }
        }

        await _next(context);
    }
}

/// <summary>
/// Extension method to add WebSocket auth middleware to the pipeline
/// </summary>
public static class WebSocketAuthMiddlewareExtensions
{
    public static IApplicationBuilder UseWebSocketAuth(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<WebSocketAuthMiddleware>();
    }
}
