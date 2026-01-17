using Npgsql;
using Resend;
using learntree.infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using learntree.infrastructure.Services.Email;
using learntree.infrastructure.Services.Authentication;
using learntree.application.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using learntree.api.Proxy;
using learntree.api.Middleware;
using learntree.infrastructure.Services.Seeding;
using learntree.infrastructure.Services;
using learntree.domain;

namespace learntree.api;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        var withMigrate = Array.Exists(args, a => string.Equals(a, "--with-migrate", StringComparison.OrdinalIgnoreCase));

        builder.Services.AddHttpClient<ResendClient>();
        builder.Services.AddTransient<IEmailSender<ApplicationUser>, ResendEmailSender>();
        builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
        builder.Services.AddScoped<IConceptMapService, ConceptMapService>();
        builder.Services.AddScoped<ISubGraphService, SubGraphService>();
        builder.Services.AddScoped<ModelPricingSeeder>();
        builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();
        builder.Services.AddHttpContextAccessor();

        builder.Services.AddControllers();

        // Configure CORS for cookie-based authentication
        builder.Services.AddCors(options =>
        {
            options.AddDefaultPolicy(policy =>
            {
                policy.WithOrigins(
                    "https://localhost:3000"
                )
                .AllowCredentials()
                .AllowAnyHeader()
                .AllowAnyMethod();
            });
        });

        // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();

        // Configure Database with Npgsql JSON support
        var connectionString = builder.Configuration.GetConnectionString("LearnTreeDb");
        var dataSourceBuilder = new NpgsqlDataSourceBuilder(connectionString);
        dataSourceBuilder.EnableDynamicJson();
        var dataSource = dataSourceBuilder.Build();

        builder.Services.AddDbContext<ApplicationDbContext>(options =>
        {
            options.UseNpgsql(dataSource, b =>
            {
                b.MigrationsAssembly("learntree.infrastructure");
            });
        });

        // Configure Identity
        builder.Services.AddIdentityCore<ApplicationUser>(options =>
        {
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireUppercase = true;
            options.Password.RequireNonAlphanumeric = true;
            options.Password.RequiredLength = 8;
            options.User.RequireUniqueEmail = true;
            options.SignIn.RequireConfirmedEmail = true;
        })
        .AddRoles<IdentityRole>()
        .AddEntityFrameworkStores<ApplicationDbContext>()
        .AddDefaultTokenProviders();

        // Configure JWT authentication
        var jwtSecret = builder.Configuration["Jwt:Secret"] ?? throw new InvalidOperationException("JWT Secret not configured");
        var jwtWebSocketSecret = builder.Configuration["Jwt:WebSocketSecret"] ?? throw new InvalidOperationException("JWT WebSocket Secret not configured");
        var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "LearnTreeAPI";
        var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "LearnTreeClient";

        builder.Services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
                ValidateIssuer = true,
                ValidIssuer = jwtIssuer,
                ValidateAudience = true,
                ValidAudience = jwtAudience,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero // No tolerance for expiration
            };

            // Read JWT from cookie or query string (for WebSocket connections)
            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    // For WebSocket connections, check query string first
                    if (context.Request.Path.StartsWithSegments("/ws"))
                    {
                        var tokenFromQuery = context.Request.Query["access_token"].FirstOrDefault();
                        if (!string.IsNullOrEmpty(tokenFromQuery))
                        {
                            context.Token = tokenFromQuery;

                            // WebSocket tokens use a different secret key
                            // We need to update the validation parameters for WebSocket tokens
                            context.Options.TokenValidationParameters = new TokenValidationParameters
                            {
                                ValidateIssuerSigningKey = true,
                                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtWebSocketSecret)),
                                ValidateIssuer = true,
                                ValidIssuer = jwtIssuer,
                                ValidateAudience = true,
                                ValidAudience = jwtAudience,
                                ValidateLifetime = true,
                                ClockSkew = TimeSpan.Zero // No tolerance for expiration
                            };

                            return Task.CompletedTask;
                        }
                    }

                    // Check if token is in cookie
                    var accessToken = context.Request.Cookies["access_token"];
                    if (!string.IsNullOrEmpty(accessToken))
                    {
                        context.Token = accessToken;
                    }
                    return Task.CompletedTask;
                }
            };
        })
        .AddCookie(IdentityConstants.ExternalScheme, options =>
        {
            options.Cookie.Name = "external_auth";
            options.Cookie.HttpOnly = true;
            options.Cookie.IsEssential = true;
            options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
            options.Cookie.SameSite = SameSiteMode.Lax;
            options.Cookie.Path = "/";
            // External cookie expires after 15 minutes - just long enough for the OAuth callback
            options.ExpireTimeSpan = TimeSpan.FromMinutes(15);
        })
        .AddGoogle(options =>
        {
            options.ClientId = builder.Configuration["Authentication:Google:ClientId"] ?? throw new InvalidOperationException("Google ClientId not configured");
            options.ClientSecret = builder.Configuration["Authentication:Google:ClientSecret"] ?? throw new InvalidOperationException("Google ClientSecret not configured");
            options.SaveTokens = true;

            // Specify the sign-in scheme to use for storing external login info
            options.SignInScheme = IdentityConstants.ExternalScheme;

            // Request email and profile scopes
            options.Scope.Add("email");
            options.Scope.Add("profile");

            options.Events.OnCreatingTicket = context =>
            {
                var picture = context.User.GetProperty("picture").GetString();
                
                if (picture != null)
                {
                    context.Identity?.AddClaim(new System.Security.Claims.Claim("picture", picture));
                }

                return Task.CompletedTask;
            };

            // Configure correlation cookie for OAuth state validation
            options.CorrelationCookie.Name = "LearnTree.Correlation";
            options.CorrelationCookie.HttpOnly = true;
            options.CorrelationCookie.IsEssential = true;
            options.CorrelationCookie.SameSite = SameSiteMode.Lax;
            options.CorrelationCookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
            options.CorrelationCookie.Path = "/";
        });

        builder.Services.AddAuthorization();

        // Configure YARP Reverse Proxy
        builder.Services
            .AddReverseProxy()
            .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"))
            .AddTransforms<LlmRequestTransformer>();

        var app = builder.Build();

        if (withMigrate)
        {
            app.Logger.LogInformation("Starting database migration as --with-migrate flag is set.");
            using (var scope = app.Services.CreateScope())
            {
                try
                {
                    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                    dbContext.Database.Migrate();

                    app.Logger.LogInformation("Database migration completed successfully.");
                }
                catch (Exception ex)
                {
                    app.Logger.LogError(ex, "An error occurred while migrating the database.");
                }
            }
        }

        _ = Task.Run(async () =>
        {
            using var scope = app.Services.CreateScope();
            try
            {
                var seeder = scope.ServiceProvider.GetRequiredService<ModelPricingSeeder>();
                await seeder.SeedAsync();
            }
            catch (Exception ex)
            {
                app.Logger.LogError(ex, "An error occurred while seeding model pricing data.");
            }
        });

        // Configure the HTTP request pipeline.
        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI();
        }

        // Only use HTTPS redirection in production
        if (!app.Environment.IsDevelopment())
        {
            app.UseHttpsRedirection();
        }

        app.UseCors();

        // Add correlation ID middleware early in pipeline
        app.UseCorrelationId();

        // Add request logging middleware for debugging
        app.Use(async (context, next) =>
        {
            app.Logger.LogInformation("Request: {Method} {Path} from {Origin}",
                context.Request.Method,
                context.Request.Path,
                context.Request.Headers["Origin"].ToString());

            // Log cookies
            if (context.Request.Cookies.Any())
            {
                app.Logger.LogInformation("Cookies: {Cookies}",
                    string.Join(", ", context.Request.Cookies.Select(c => c.Key)));
            }

            await next();

            app.Logger.LogInformation("Response: {StatusCode} for {Path}",
                context.Response.StatusCode,
                context.Request.Path);
        });

        app.UseAuthentication();
        app.UseAuthorization();

        // Enable WebSocket support for YARP proxy
        app.UseWebSockets(new WebSocketOptions
        {
            KeepAliveInterval = TimeSpan.FromSeconds(30)
        });

        // Map our custom authentication controller
        app.MapControllers();

        // Map YARP reverse proxy (this should be last)
        // Requires authentication for all proxied requests
        app.MapReverseProxy().RequireAuthorization();

        app.Run();
    }
}
