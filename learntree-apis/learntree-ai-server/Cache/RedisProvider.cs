using StackExchange.Redis;

namespace learntree_ai_server.Cache
{
    public class RedisProvider
    {
        private readonly string? host;
        private readonly string? port;
        private readonly string? password;

        public RedisProvider(IConfiguration configuration)
        {
            this.host = configuration["Redis:Host"];
            this.port = configuration["Redis:Port"];
            this.password = configuration["Redis:Password"];
        }

        public ConnectionMultiplexer GetConnectionMultiplexer()
        {
            return ConnectionMultiplexer.Connect($"{host}:{port}", cfg =>
            {
                cfg.Password = password;
            });
        }
    }
}
