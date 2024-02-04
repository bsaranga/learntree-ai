namespace lt_bff.Models.Request
{
    public class GoogleIdentityToken
    {
        public string ClientId { get; }
        public string IdentityToken { get; }

        public GoogleIdentityToken(string ClientId, string IdentityToken)
        {
            this.ClientId = ClientId;
            this.IdentityToken = IdentityToken;
        }
    }
}
