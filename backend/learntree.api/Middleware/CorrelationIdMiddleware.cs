namespace learntree.api.Middleware;

/// <summary>
/// Middleware that ensures every request has a correlation ID for end-to-end tracing.
/// Reads from X-Correlation-Id header if provided by frontend, otherwise generates a new one.
/// </summary>
public class CorrelationIdMiddleware
{
    private readonly RequestDelegate _next;
    private const string CorrelationIdHeader = "X-Correlation-Id";

    public CorrelationIdMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // Check if correlation ID was provided by the client
        if (!context.Request.Headers.TryGetValue(CorrelationIdHeader, out var correlationId)
            || string.IsNullOrWhiteSpace(correlationId))
        {
            // Generate a new correlation ID if not provided
            correlationId = Guid.NewGuid().ToString();
        }

        // Store in HttpContext.Items for access throughout the request pipeline
        context.Items[CorrelationIdHeader] = correlationId.ToString();

        // Add to response headers so frontend can see it
        context.Response.OnStarting(() =>
        {
            context.Response.Headers[CorrelationIdHeader] = correlationId.ToString();
            return Task.CompletedTask;
        });

        await _next(context);
    }
}

/// <summary>
/// Extension methods for CorrelationIdMiddleware
/// </summary>
public static class CorrelationIdMiddlewareExtensions
{
    public static IApplicationBuilder UseCorrelationId(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<CorrelationIdMiddleware>();
    }

    /// <summary>
    /// Gets the correlation ID from the current HttpContext
    /// </summary>
    public static string? GetCorrelationId(this HttpContext context)
    {
        return context.Items["X-Correlation-Id"]?.ToString();
    }
}
