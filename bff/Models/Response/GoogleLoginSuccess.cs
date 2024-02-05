namespace lt_bff.Models.Response
{
    public class GoogleLoginSuccess
    {
        public string UserId { get; }
        public string Name { get; }
        public string Email { get; }
        public string PictureUrl { get; }

        public GoogleLoginSuccess(string userId, string name, string email, string pictureUrl)
        {
            UserId = userId;
            Name = name;
            Email = email;
            PictureUrl = pictureUrl;
        }
    }
}
