namespace lt_bff.Models.Response
{
    public class AuthStatus
    {
        public bool IsAuthenticated { get; }
        public string? Username { get; }

        public AuthStatus(bool isAuthenticated, string? username)
        {
            IsAuthenticated = isAuthenticated;
            Username = username;
        }
    }
}
