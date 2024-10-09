using lt_api.DbAbstractions;
using lt_api.DbAbstractions.Repositories;
using lt_api.Services;
using lt_api.Services.Contracts;
using lt_api.Utilities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace lt_api
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddControllers();

            builder.Services.AddHttpContextAccessor();
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();
            
            builder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            }).AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = false,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = "http://localhost:5000",
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("as98sduahsda89s7d9ayshda9sd98adu"))
                };

                options.Events = new JwtBearerEvents
                {
                    // TODO: Log any token validaiton errors
                    OnTokenValidated = context =>
                    {
                        var validated = context.SecurityToken;
                        return Task.CompletedTask;
                    },
                    OnAuthenticationFailed = context =>
                    {
                        var failed = context.Exception;
                        return Task.CompletedTask;
                    }
                };
            });

            builder.Services.AddDbContext<ApplicationDbContext>(options =>
            {
                options.EnableDetailedErrors(true);
                options.EnableSensitiveDataLogging(true);
                options.UseNpgsql(builder.Configuration.GetConnectionString("LtAppDb"));
            });

            builder.Services.AddScoped<AuthorizationUtils>();
            builder.Services.AddScoped<ChatRepository>();
            builder.Services.AddScoped<ConceptMapRepository>();
            builder.Services.AddScoped<IWebSearch, WebSearchService>();

            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseAuthentication();

            app.UseAuthorization();

            app.MapControllers();

            app.Run();
        }
    }
}
