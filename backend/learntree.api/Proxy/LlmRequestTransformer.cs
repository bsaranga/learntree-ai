using System.Security.Claims;
using learntree.api.Middleware;
using Yarp.ReverseProxy.Transforms;
using Yarp.ReverseProxy.Transforms.Builder;

namespace learntree.api.Proxy;

/// <summary>
/// Custom request transformer for LLM service requests.
/// This interceptor can inspect and modify requests before they're proxied to the FastAPI service.
/// </summary>
public class LlmRequestTransformer : ITransformProvider
{
    private readonly ILogger<LlmRequestTransformer> _logger;

    public LlmRequestTransformer(ILogger<LlmRequestTransformer> logger)
    {
        _logger = logger;
    }

    public void ValidateRoute(TransformRouteValidationContext context)
    {
        // No validation needed
    }

    public void ValidateCluster(TransformClusterValidationContext context)
    {
        // No validation needed
    }

    public void Apply(TransformBuilderContext context)
    {
        // Add request transform
        context.AddRequestTransform(async transformContext =>
        {
            var httpContext = transformContext.HttpContext;

            var correlationId = httpContext.GetCorrelationId();

            _logger.LogInformation(
                "Intercepting LLM request: {Method} {Path} from user {UserId} [CorrelationId: {CorrelationId}]",
                httpContext.Request.Method,
                httpContext.Request.Path,
                httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "anonymous",
                correlationId ?? "none"
            );

            // Add custom headers if needed
            // Example: Add user ID header for the FastAPI service
            var userId = httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!string.IsNullOrEmpty(userId))
            {
                transformContext.ProxyRequest.Headers.Add("X-User-Id", userId);
            }

            // Add email header
            var email = httpContext.User.FindFirstValue(ClaimTypes.Email);
            if (!string.IsNullOrEmpty(email))
            {
                transformContext.ProxyRequest.Headers.Add("X-User-Email", email);
            }

            // Add correlation ID header for request tracing
            if (!string.IsNullOrEmpty(correlationId))
            {
                transformContext.ProxyRequest.Headers.Add("X-Correlation-Id", correlationId);
            }

            // Log request body for debugging (be careful with large payloads in production)
            if (httpContext.Request.ContentLength > 0 && httpContext.Request.ContentLength < 10000)
            {
                httpContext.Request.EnableBuffering();
                var body = await new StreamReader(httpContext.Request.Body).ReadToEndAsync();
                httpContext.Request.Body.Position = 0;
                _logger.LogDebug("Request body: {Body}", body);
            }

            await Task.CompletedTask;
        });

        // Add response transform
        context.AddResponseTransform(async transformContext =>
        {
            _logger.LogInformation(
                "LLM response: {StatusCode} for {Path}",
                transformContext.HttpContext.Response.StatusCode,
                transformContext.HttpContext.Request.Path
            );

            await Task.CompletedTask;
        });
    }
}
