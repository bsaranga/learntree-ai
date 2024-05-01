
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace lt_bff
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            string? connectionString = builder.Configuration.GetConnectionString("IdentityDb");

            builder.Services.AddDbContext<ApplicationDbContext>(options =>
            {
                if (connectionString != null)
                    options.UseNpgsql(connectionString);

                options.EnableDetailedErrors();
            });

            builder.Services.AddAuthorization();

            builder.Services.AddIdentityApiEndpoints<IdentityUser>()
                            .AddEntityFrameworkStores<ApplicationDbContext>();

            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

            builder.Services.AddReverseProxy()
                            .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseDefaultFiles("/");
            
            app.UseStaticFiles();

            app.UseAuthorization();

            app.MapGroup("/id").MapIdentityApi<IdentityUser>();

            app.MapControllers();

            app.MapReverseProxy(builder =>
            {
                builder.Use((context, next) =>
                {
                    if (context.User.Identity != null && context.User.Identity.IsAuthenticated)
                    {
                        string tokenSecret = "as98sduahsda89s7d9ayshda9sd98adu";
                        var tokenHandler = new JwtSecurityTokenHandler();
                        var key = Encoding.ASCII.GetBytes(tokenSecret);

                        var tokenDescriptor = new SecurityTokenDescriptor
                        {
                            Issuer = "http://localhost:5000",
                            Subject = new ClaimsIdentity(context.User.Claims),
                            Expires = DateTime.UtcNow.AddMinutes(5),
                            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
                        };

                        var securityToken = tokenHandler.CreateToken(tokenDescriptor);
                        var token = tokenHandler.WriteToken(securityToken);
                        context.Request.Headers.Remove("Cookie");
                        context.Request.Headers.Append("Authorization", $"Bearer {token}");
                    }
                    return next();
                });
            });

            app.Run();
        }
    }
}
