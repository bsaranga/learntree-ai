using System.Security.Claims;

namespace lt_api.Utilities
{
    public class AuthorizationUtils
    {
        private HttpContext? httpContext;

        public AuthorizationUtils(IHttpContextAccessor httpContextAccessor)
        {
            httpContext = httpContextAccessor.HttpContext;
        }

        public string GetUserId()
        {
            var userId = httpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            // TODO: Throw custom exception
            if (userId == null)
                throw new Exception("User not authenticated");
            return userId;
        }
    }
}
